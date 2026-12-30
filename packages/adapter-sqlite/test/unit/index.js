import { strict as assert } from "node:assert";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { describe, it } from "node:test";

// Set before the adapter is imported, as it reads its defaults on import.
// Many hosts set `DATABASE_URL` to another database’s address.
process.env.DATABASE_URL = "postgres://user:password@database.example/app";
process.env.SQLITE_FILE = ":memory:";

const { default: SqliteAdapter } = await import("../../index.js");

/**
 * @returns {{registered: object[], addDatabaseAdapter: (adapter: object) => void}} Minimal Indiekit stand-in recording registrations
 */
const fakeIndiekit = () => {
  /**
  @type {object[]}
   */
  const registered = [];

  return {
    registered,
    addDatabaseAdapter(/** @type {object} */ adapter) {
      registered.push(adapter);
    },
  };
};

describe("adapter-sqlite", () => {
  it("Reads its file from SQLITE_FILE, not DATABASE_URL", async () => {
    const Indiekit = fakeIndiekit();
    const adapter = new SqliteAdapter();

    await adapter.init(Indiekit);
    const { database, error, close } = await adapter.open();

    assert.equal(Indiekit.registered.length, 1);
    assert.equal(error, undefined);
    assert.ok(database);
    await close();
  });

  it("Does not register when no file is configured", async () => {
    const Indiekit = fakeIndiekit();
    const adapter = new SqliteAdapter({ file: undefined });

    await adapter.init(Indiekit);

    assert.equal(Indiekit.registered.length, 0);
  });

  it("Refuses a file: address with a query, rather than naming a file after it", async () => {
    const adapter = new SqliteAdapter({ file: "file:indiekit.db?mode=ro" });

    await assert.rejects(adapter.init(fakeIndiekit()), /`\?mode=ro`/);
  });

  it("Opens a relative file: address from the working directory", async () => {
    const cwd = process.cwd();
    const directory = mkdtempSync(path.join(tmpdir(), "adapter-sqlite-"));

    try {
      process.chdir(directory);

      for (const [file, opened] of [
        ["file:./dotted.db", "dotted.db"],
        ["file:bare.db", "bare.db"],
      ]) {
        const adapter = new SqliteAdapter({ file });
        await adapter.init(fakeIndiekit());
        const { error, close } = await adapter.open();
        await close();

        assert.equal(error, undefined);
        assert.ok(
          existsSync(path.join(directory, opened)),
          `${file} was not opened in the working directory`,
        );
      }
    } finally {
      process.chdir(cwd);
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
