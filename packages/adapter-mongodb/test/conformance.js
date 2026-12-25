import { runConformance } from "@indiekit/database-conformance";
import { MongoMemoryServer } from "mongodb-memory-server";

import MongodbAdapter from "../index.js";

runConformance({
  name: "MongoDB adapter",
  async open() {
    const mongoServer = await MongoMemoryServer.create();
    const adapter = new MongodbAdapter({ url: mongoServer.getUri() });
    await adapter.init({ addDatabaseAdapter() {} });
    const { database, close } = await adapter.open();

    if (!database) {
      throw new Error("The adapter did not open a database");
    }

    return {
      database,
      async close() {
        await close();
        await mongoServer.stop();
      },
    };
  },
});
