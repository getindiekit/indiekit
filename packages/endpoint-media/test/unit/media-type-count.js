import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { testDatabase } from "@indiekit-test/database";

import { mediaTypeCount } from "../../lib/media-type-count.js";

const { client, database, mongoServer } = await testDatabase();
const media = database.collection("media");
const published = new Date("2026-12-19T12:00:00.000Z");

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
    const result = await mediaTypeCount.get(media, {
      published,
      "media-type": "photo",
    });

    assert.equal(result, 2);
  });

  it("Doesn’t count the media being updated, by its uid", async () => {
    const item = await media.findOne({});
    assert.ok(item);

    const result = await mediaTypeCount.get(media, {
      uid: item.properties.uid,
      published,
      "media-type": "photo",
    });

    assert.equal(result, 1);
  });

  it("Doesn’t count the media being updated, by its URL", async () => {
    const result = await mediaTypeCount.get(media, {
      published,
      "media-type": "photo",
      url: "https://website.example/photo-1.jpg",
    });

    assert.equal(result, 1);
  });

  it("Doesn’t count media of another type", async () => {
    const result = await mediaTypeCount.get(media, {
      published,
      "media-type": "audio",
    });

    assert.equal(result, 0);
  });
});
