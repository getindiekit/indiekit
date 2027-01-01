import { runConformance } from "@indiekit/database-conformance";

import SqliteAdapter from "../index.js";

runConformance({
  name: "SQLite adapter",
  async open() {
    // `:memory:` is a database per connection, so each run starts empty and
    // leaves nothing behind — no server to start, and no file to clean up
    const adapter = new SqliteAdapter({ file: ":memory:" });
    await adapter.init({ addDatabaseAdapter() {} });
    const { database, close } = await adapter.open();

    if (!database) {
      throw new Error("The adapter did not open a database");
    }

    return { database, close };
  },
});
