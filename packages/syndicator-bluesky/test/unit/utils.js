import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { AtpAgent } from "@atproto/api";
import { MockPds } from "@indiekit-test/atproto-pds";
import { getFixture } from "@indiekit-test/fixtures";
import { mockAgent } from "@indiekit-test/mock-agent";
import sharp from "sharp";

import {
  createHashtags,
  createRichText,
  constrainImage,
  getHtmlLinks,
  getLinkFacets,
  getPostImage,
  getPostParts,
  getPostText,
  htmlToStatusText,
  uriToPostUrl,
} from "../../lib/utils.js";

describe("syndicator-bluesky/lib/utils", async () => {
  const pds = new MockPds();

  let /** @type {AtpAgent} */ seedAgent;

  const largeImage = await sharp({
    create: {
      width: 640,
      height: 640,
      channels: 4,
      background: { r: 255, g: 128, b: 0, alpha: 1 },
      noise: {
        type: "gaussian",
        mean: 128,
        sigma: 30,
      },
    },
  })
    .png()
    .toBuffer();

  before(async () => {
    await mockAgent("syndicator-bluesky", { pds });

    seedAgent = new AtpAgent({ service: pds.origin });
  });

  it("Converts plain text to rich text", async () => {
    const result = await createRichText(seedAgent, "foo https://bar.baz");

    assert.deepEqual(result.facets, [
      {
        features: [
          {
            $type: "app.bsky.richtext.facet#link",
            uri: "https://bar.baz",
          },
        ],
        index: {
          byteEnd: 19,
          byteStart: 4,
        },
      },
    ]);
  });

  it("Returns unconstrained image if already small enough", async () => {
    const maxBytes = 1024 * 1024; // 1MB

    const smallImage = await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 3,
        background: { r: 255, g: 0, b: 0 },
      },
    })
      .jpeg({ quality: 90 })
      .toBuffer();

    const result = await constrainImage(smallImage, maxBytes);

    assert.deepStrictEqual(result, smallImage);
  });

  it("Compresses image larger than maximum file size", async () => {
    const maxBytes = 100 * 1024; // 100KB
    const result = await constrainImage(largeImage, maxBytes, 90);
    const metadata = await sharp(result).metadata();

    assert.ok(result.byteLength <= maxBytes);
    assert.strictEqual(metadata.format, "jpeg");
  });

  it("Gets resized post image", async () => {
    const result = await getPostImage(largeImage, "image/png");
    const metadata = await sharp(result.buffer).metadata();
    const maxBytes = 1024 * 1024; // 1MB

    assert.ok(metadata.size);
    assert.ok(metadata.size <= maxBytes);
    assert.equal(result.mimeType, "image/jpeg");
  });

  it("Gets post parts", () => {
    const result = getPostParts(
      "https://bsky.example/profile/did:plc:ix4srp5t7rswkoachemlkzdt/post/3llped5ya3b22",
    );

    assert.deepEqual(result, {
      did: "did:plc:ix4srp5t7rswkoachemlkzdt",
      rkey: "3llped5ya3b22",
    });
  });

  it("Gets post text for post with no content", () => {
    const result = getPostText(
      JSON.parse(getFixture("jf2/photo-untitled.jf2")),
    );

    assert.equal(result, "");
  });

  it("Gets post text with article post name and URL", () => {
    const result = getPostText(
      JSON.parse(getFixture("jf2/article-content-provided-html-text.jf2")),
    );

    assert.equal(result, "What I had for lunch https://foo.bar/lunchtime");
  });

  it("Gets post text with categories added as hashtags", () => {
    const result = getPostText(
      JSON.parse(getFixture("jf2/note-category-provided.jf2")),
      false,
      true,
    );

    assert.equal(
      result,
      "I ate a cheese sandwich, which was nice.\n\n#lunch #cheesesandwiches",
    );
  });

  it("Gets post text without hashtags if categories not included", () => {
    const result = getPostText(
      JSON.parse(getFixture("jf2/note-category-provided.jf2")),
    );

    assert.equal(result, "I ate a cheese sandwich, which was nice.");
  });

  it("Gets post text without repeating hashtags already in content", () => {
    const result = getPostText(
      {
        content: { html: "<p>I ate a cheese sandwich. #lunch</p>" },
        category: ["lunch", "food"],
      },
      false,
      true,
    );

    assert.equal(result, "I ate a cheese sandwich. #lunch\n\n#food");
  });

  it("Gets post text with hashtags within the character limit", () => {
    const result = getPostText(
      {
        content: { html: `<p>${"cheese ".repeat(60).trim()}</p>` },
        category: ["lunch"],
      },
      false,
      true,
    );

    assert.ok(result.length <= 300);
    assert.ok(result.endsWith("\n\n#lunch"));
  });

  it("Gets hashtags from categories", () => {
    assert.deepEqual(createHashtags(["lunch", "food"]), ["#lunch", "#food"]);
  });

  it("Gets hashtag from last segment of a hierarchical category", () => {
    assert.deepEqual(createHashtags(["holidays/family trips"]), [
      "#familytrips",
    ]);
  });

  it("Gets hashtags without characters Bluesky doesn’t recognise", () => {
    assert.deepEqual(createHashtags(["cheese sandwiches", "web-design"]), [
      "#cheesesandwiches",
      "#webdesign",
    ]);
  });

  it("Gets no hashtag for a category longer than 64 characters", () => {
    assert.deepEqual(createHashtags(["a".repeat(65)]), []);
  });

  it("Gets no hashtags if no categories given", () => {
    assert.deepEqual(createHashtags(), []);
  });

  it("Gets post text with HTML content", () => {
    const result = getPostText(
      JSON.parse(getFixture("jf2/note-content-provided-html.jf2")),
    );

    assert.equal(result, "> I ate a cheese sandwich, which was > 10.");
  });

  it("Gets post text with HTML content and appends last link", () => {
    const result = getPostText(
      JSON.parse(getFixture("jf2/note-content-provided-html-with-link.jf2")),
    );

    assert.equal(
      result,
      "> I ate a cheese sandwich, which was > 10. https://en.wikipedia.org/wiki/Cheese",
    );
  });

  it("Convert HTML to status text", () => {
    const result = htmlToStatusText(
      "<p>I ate a <em>cheese</em> sandwich, which was nice.</p>",
    );

    assert.equal(result, "I ate a cheese sandwich, which was nice.");
  });

  it("Convert HTML to status text, appending last link href if present", () => {
    const result = htmlToStatusText(
      '<p>Hello <a href="/hello">world</a>, hello <a href="https://moon.example">moon</a>.</p>',
    );

    assert.equal(result, "Hello world, hello moon. https://moon.example");
  });

  it("Gets links from HTML", () => {
    const result = getHtmlLinks(
      '<p>Hello <a href="/hello">world</a>, hello <a href="https://moon.example"><em>moon</em> base</a>.</p>',
    );

    assert.deepEqual(result, [
      { text: "moon base", url: "https://moon.example" },
    ]);
  });

  it("Gets link text as it appears in post text", () => {
    const html =
      '<p>Watch <a href="https://tj.example">Tom &amp; Jerry</a> or <a href="https://cafe.example">caf&eacute;   <b>life</b>\n now</a>.</p>';
    const result = getHtmlLinks(html);

    assert.deepEqual(result, [
      { text: "Tom & Jerry", url: "https://tj.example" },
      { text: "café life now", url: "https://cafe.example" },
    ]);

    const text = htmlToStatusText(html);
    for (const link of result) {
      assert.ok(text.includes(link.text), link.text);
    }
  });

  it("Gets link text without markup", () => {
    const result = getHtmlLinks(
      '<a href="https://evil.example"><scr<script>ipt>alert(1)</script>hi</a>',
    );

    assert.equal(result.length, 1);
    assert.doesNotMatch(result[0].text, /</);
  });

  it("Gets links from HTML with many unclosed tags", () => {
    const result = getHtmlLinks(
      `<p>${'<a href="http://!"'.repeat(4000)}>moon</a>`,
    );

    assert.deepEqual(result, [{ text: "moon", url: "http://!" }]);
  });

  it("Gets text of a link nested in another as its own", () => {
    const result = getHtmlLinks(
      '<p><a href="https://one.example">one <a href="https://two.example">two</a></p>',
    );

    assert.deepEqual(result, [
      { text: "one", url: "https://one.example" },
      { text: "two", url: "https://two.example" },
    ]);
  });

  it("Gets link facets for link text within post text", () => {
    const result = getLinkFacets("Héllo moon, moon.", [
      { text: "moon", url: "https://moon.example" },
      { text: "moon", url: "https://moon.example/2" },
      { text: "https://sun.example", url: "https://sun.example" },
      { text: "mars", url: "https://mars.example" },
    ]);

    assert.deepEqual(result, [
      {
        index: { byteStart: 7, byteEnd: 11 },
        features: [
          {
            $type: "app.bsky.richtext.facet#link",
            uri: "https://moon.example",
          },
        ],
      },
      {
        index: { byteStart: 13, byteEnd: 17 },
        features: [
          {
            $type: "app.bsky.richtext.facet#link",
            uri: "https://moon.example/2",
          },
        ],
      },
    ]);
  });

  it("Converts text to rich text with link facets, keeping detected ones", async () => {
    const text = "foo https://bar.baz moon";
    const facets = getLinkFacets(text, [
      { text: "moon", url: "https://moon.example" },
      { text: "bar.baz", url: "https://overlap.example" },
    ]);
    const result = await createRichText(seedAgent, text, facets);

    assert.ok(result.facets);
    assert.deepEqual(
      result.facets.map(
        (facet) =>
          /** @type {AppBskyRichtextFacet.Link} */ (facet.features[0]).uri,
      ),
      ["https://bar.baz", "https://moon.example"],
    );
  });

  it("Converts Bluesky URI to post URL", () => {
    const result = uriToPostUrl(
      "https://app.example/profile",
      "at://did:plc:ix4srp5t7rswkoachemlkzdt/app.bsky.feed.post/3llped5ya3b22",
    );

    assert.equal(
      result,
      "https://app.example/profile/did:plc:ix4srp5t7rswkoachemlkzdt/post/3llped5ya3b22",
    );
  });

  it("Throws error converting invalid Bluesky URI to post URL", () => {
    assert.throws(
      () => uriToPostUrl("https://app.example/profile", "https://foo.bar"),
      { message: "Not a valid AT URI: https://foo.bar" },
    );
  });
});

/**
 * @import { AppBskyRichtextFacet } from "@atproto/api"
 */
