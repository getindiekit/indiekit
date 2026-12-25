import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { testDatabase } from "@indiekit-test/database";

import { postTypeCount } from "../../lib/post-type-count.js";

// An ISO string, as posts are stored, so the cast `countInDateRange` makes is
// exercised; a `Date` would make it a no-op.
const published = "2026-02-14T13:24:00+01:00";
const timeZone = "Europe/Brussels";

// The Collection API collection, as a plug-in is given: `countInDateRange` is an
// operation the Collection API owns, and the driver’s own collection has no such
// method to fall through to.
const { adapterDatabase, client, mongoServer } = await testDatabase();
const posts = adapterDatabase.collection("posts");

describe("endpoint-micropub/lib/post-type-count", () => {
  before(async () => {
    await posts.insertMany([
      {
        properties: {
          type: "entry",
          "post-type": "note",
          published,
          name: "Foo",
          url: "https://website.example/foo",
          uid: "0191f6e0-1234-7abc-8def-0123456789ab",
        },
      },
      {
        properties: {
          type: "entry",
          "post-type": "note",
          published,
          name: "Bar",
          url: "https://website.example/bar",
          uid: "0191f6e0-5678-7abc-8def-0123456789ab",
        },
      },
    ]);
  });

  after(async () => {
    await client.close();
    await mongoServer.stop();
  });

  it("Counts posts of a given type published on the same day", async () => {
    const result = await postTypeCount.get(
      posts,
      {
        type: "entry",
        published,
        "post-type": "note",
      },
      timeZone,
    );

    assert.equal(result, 2);
  });

  it("Doesn’t count the post being updated, by its uid", async () => {
    const post = await posts.findOne({});
    assert.ok(post);

    const result = await postTypeCount.get(
      posts,
      {
        uid: post.properties.uid,
        type: "entry",
        published,
        "post-type": "note",
      },
      timeZone,
    );

    assert.equal(result, 1);
  });

  it("Doesn’t count the post being updated, by its URL", async () => {
    const result = await postTypeCount.get(
      posts,
      {
        type: "entry",
        published,
        "post-type": "note",
        url: "https://website.example/foo",
      },
      timeZone,
    );

    assert.equal(result, 1);
  });

  it("Doesn’t count posts of another type", async () => {
    const result = await postTypeCount.get(
      posts,
      {
        type: "entry",
        published,
        "post-type": "photo",
      },
      timeZone,
    );

    assert.equal(result, 0);
  });

  it("Counts posts published on the same day in the given time zone", async () => {
    // Both are 10 October in Europe/Brussels, either side of UTC midnight, so
    // a window derived from the server’s own zone splits them apart.
    await posts.insertMany([
      {
        properties: {
          type: "entry",
          "post-type": "article",
          published: "2026-10-10T00:30:00+02:00",
          url: "https://website.example/early",
        },
      },
      {
        properties: {
          type: "entry",
          "post-type": "article",
          published: "2026-10-10T23:30:00+02:00",
          url: "https://website.example/late",
        },
      },
    ]);

    const result = await postTypeCount.get(
      posts,
      {
        type: "entry",
        published: "2026-10-10T23:30:00+02:00",
        "post-type": "article",
      },
      "Europe/Brussels",
    );

    assert.equal(result, 2);
  });

  it("Doesn’t count posts with published dates that can’t be read", async () => {
    await posts.insertOne({
      properties: {
        "post-type": "note",
        published: "not a date",
        url: "https://website.example/not-a-date",
      },
    });
    const result = await postTypeCount.get(
      posts,
      {
        published: "2027-01-01T12:00:00Z",
        "post-type": "note",
      },
      "UTC",
    );
    assert.equal(result, 0);
  });
});
