import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { testDatabase } from "@indiekit-test/database";
import { mockAgent } from "@indiekit-test/mock-agent";
import { testServer } from "@indiekit-test/server";
import { testToken } from "@indiekit-test/token";
import supertest from "supertest";

await mockAgent("endpoint-micropub");
const { client, mongoServer, mongoUri } = await testDatabase();
const server = await testServer({
  "@indiekit/adapter-mongodb": { url: mongoUri },
});
const request = supertest.agent(server);

/**
 * Query published posts
 * @param {Record<string, number|string|string[]>} parameters - Query parameters
 * @returns {Promise<Response>} Response
 */
const query = async (parameters) =>
  request
    .get("/micropub")
    .auth(await testToken(), { type: "bearer" })
    .set("accept", "application/json")
    .query({ q: "source", ...parameters });

describe("endpoint-micropub GET /micropub?q=source&filter=*&category=*&post-type=*", () => {
  before(async () => {
    // Two notes with content, one with a name only and a bookmark; the test
    // configuration has no article post type, so no post may carry both
    for (const post of [
      "h=entry&name=Cheese+sandwich&category=food",
      "h=entry&content=Bicycle+ride+at+dawn&category=cycling",
      "h=entry&content=Building+for+the+web&category=food",
      "h=entry&bookmark-of=https%3A%2F%2Fbookmark.example%2F&name=Saved+for+later",
    ]) {
      const created = await request
        .post("/micropub")
        .auth(await testToken(), { type: "bearer" })
        .set("accept", "application/json")
        .send(post);
      assert.ok(created.status < 300, `seed failed: ${created.text}`);
    }
  });

  it("Filters posts by text in the name or content", async () => {
    const byName = await query({ filter: "cheese" });
    const byContent = await query({ filter: "WEB" });

    assert.equal(byName.body.items.length, 1);
    assert.equal(byName.body.items[0].properties.name[0], "Cheese sandwich");
    assert.equal(byContent.body.items.length, 1);
    assert.match(
      JSON.stringify(byContent.body.items[0].properties.content),
      /web/,
    );
  });

  it("Filters posts by category", async () => {
    const result = await query({ category: "food" });

    assert.equal(result.body.items.length, 2);
  });

  it("Filters posts by post type", async () => {
    const bookmarks = await query({ "post-type": "bookmark" });
    const notes = await query({ "post-type": "note" });

    assert.equal(bookmarks.body.items.length, 1);
    assert.equal(bookmarks.body.items[0].properties.name[0], "Saved for later");
    assert.equal(notes.body.items.length, 3);
  });

  it("Combines filters and keeps paging", async () => {
    const page = await query({ category: "food", limit: 1 });
    const next = await query({
      category: "food",
      limit: 1,
      after: page.body.paging.after,
    });

    assert.equal(page.body.items.length, 1);
    assert.equal(next.body.items.length, 1);
    assert.notEqual(
      page.body.items[0].properties.url[0],
      next.body.items[0].properties.url[0],
    );
    assert.equal(next.body.paging.after, undefined);
  });

  it("Filters posts by several post types", async () => {
    const both = await query({ "post-type": ["note", "bookmark"] });
    const justNotes = await query({ "post-type": ["note"] });

    assert.equal(both.body.items.length, 4);
    assert.equal(both.body._count, 4);
    assert.equal(justNotes.body.items.length, 3);
    assert.equal(justNotes.body._count, 3);
  });

  it("Treats a post type that would be an operator as a string", async () => {
    const result = await query({ "post-type": ['{"$ne":"note"}', "bookmark"] });

    assert.equal(result.body.items.length, 1);
    assert.equal(result.body.items[0].properties.name[0], "Saved for later");
  });

  it("Counts every matching post, not just the page", async () => {
    const page = await query({ limit: 1 });

    assert.equal(page.body.items.length, 1);
    assert.equal(page.body._count, 4);
  });

  it("Counts posts matching each filter", async () => {
    const bookmarks = await query({ "post-type": "bookmark" });
    const food = await query({ category: "food" });
    const both = await query({ "post-type": "note", filter: "sandwich" });

    assert.equal(bookmarks.body._count, 1);
    assert.equal(food.body._count, 2);
    assert.equal(both.body._count, 1);
  });

  it("Counts nothing when no post matches", async () => {
    const result = await query({ "post-type": "photo" });

    assert.deepEqual(result.body.items, []);
    assert.equal(result.body._count, 0);
  });

  it("Returns nothing when no post matches", async () => {
    const result = await query({ filter: "sandwich", category: "cycling" });
    const byPostType = await query({
      filter: "sandwich",
      "post-type": "photo",
    });

    assert.deepEqual(result.body.items, []);
    assert.deepEqual(byPostType.body.items, []);
  });

  after(async () => {
    await client.close();
    await mongoServer.stop();
    server.close((error) => process.exit(error ? 1 : 0));
  });
});

/**
 * @import { Response } from "supertest"
 */
