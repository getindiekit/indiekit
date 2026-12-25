import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { testDatabase } from "@indiekit-test/database";

import { mediaTypeCount } from "../../lib/media-type-count.js";

// An ISO string, as media is stored, so the cast `countInDateRange` makes is
// exercised; a `Date` would make it a no-op.
const published = "2026-12-19T12:00:00.000Z";
const timeZone = "Europe/Brussels";

// The Collection API collection, as a plug-in is given: `countInDateRange` is an
// operation the Collection API owns, and the driver’s own collection has no such
// method to fall through to.
const { adapterDatabase, client, mongoServer } = await testDatabase();
const media = adapterDatabase.collection("media");

describe("endpoint-media/lib/media-type-count", () => {
  before(async () => {
    await media.insertMany([
      {
        properties: {
          "media-type": "photo",
          published,
          url: "https://website.example/photo-1.jpg",
          uid: "0191f6e0-1234-7abc-8def-0123456789ab",
        },
      },
      {
        properties: {
          "media-type": "photo",
          published,
          url: "https://website.example/photo-2.jpg",
          uid: "0191f6e0-5678-7abc-8def-0123456789ab",
        },
      },
    ]);
  });

  after(async () => {
    await client.close();
    await mongoServer.stop();
  });

  it("Counts media of a given type published on the same day", async () => {
    const result = await mediaTypeCount.get(
      media,
      {
        published,
        "media-type": "photo",
      },
      timeZone,
    );

    assert.equal(result, 2);
  });

  it("Doesn’t count the media being updated, by its uid", async () => {
    const item = await media.findOne({});
    assert.ok(item);

    const result = await mediaTypeCount.get(
      media,
      {
        uid: item.properties.uid,
        published,
        "media-type": "photo",
      },
      timeZone,
    );

    assert.equal(result, 1);
  });

  it("Doesn’t count the media being updated, by its URL", async () => {
    const result = await mediaTypeCount.get(
      media,
      {
        published,
        "media-type": "photo",
        url: "https://website.example/photo-1.jpg",
      },
      timeZone,
    );

    assert.equal(result, 1);
  });

  it("Doesn’t count media of another type", async () => {
    const result = await mediaTypeCount.get(
      media,
      {
        published,
        "media-type": "audio",
      },
      timeZone,
    );

    assert.equal(result, 0);
  });

  it("Counts media published on the same day in the given time zone", async () => {
    // Both are 10 October in Europe/Brussels, either side of UTC midnight, so
    // a window derived from the server’s own zone splits them apart.
    await media.insertMany([
      {
        properties: {
          "media-type": "photo",
          published: "2026-10-10T00:30:00+02:00",
          url: "https://website.example/early.jpg",
        },
      },
      {
        properties: {
          "media-type": "photo",
          published: "2026-10-10T23:30:00+02:00",
          url: "https://website.example/late.jpg",
        },
      },
    ]);

    const result = await mediaTypeCount.get(
      media,
      {
        published: "2026-10-10T23:30:00+02:00",
        "media-type": "photo",
      },
      "Europe/Brussels",
    );

    assert.equal(result, 2);
  });

  it("Doesn’t count media with published dates that can’t be read", async () => {
    await media.insertOne({
      properties: {
        "media-type": "photo",
        published: "not a date",
        url: "https://website.example/not-a-date",
      },
    });

    const result = await mediaTypeCount.get(
      media,
      {
        published: "2027-01-01T12:00:00Z",
        "media-type": "photo",
      },
      "UTC",
    );

    assert.equal(result, 0);
  });
});
