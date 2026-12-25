# @indiekit/database-conformance

Check a database adapter against Indiekit’s Collection API.

## Installation

`npm install @indiekit/database-conformance --save-dev`

## Usage

Call `runConformance` from a test file, giving it a function that opens a
database. It registers its assertions with `node:test`, so run the file with
`node --test`:

```js
import { runConformance } from "@indiekit/database-conformance";

import MyAdapter from "../index.js";

runConformance({
  name: "My adapter",
  async open() {
    const adapter = new MyAdapter({ url: process.env.MY_DATABASE_URL });
    const { database, close } = await adapter.open();

    if (!database) {
      throw new Error("The adapter did not open a database");
    }

    return { database, close };
  },
});
```

An adapter that passes is usable by every plug-in that stays within the
Collection API. These are the same assertions every built-in adapter runs.

## Options

| Option | Type       | Description                                                              |
| :----- | :--------- | :----------------------------------------------------------------------- |
| `name` | `string`   | Adapter name, used in test titles. _Required_.                           |
| `open` | `Function` | Opens a database, resolving to its `database` and a `close`. _Required_. |

## See also

- [Writing a database adapter](https://getindiekit.com/api/add-collection#writing-a-database-adapter)
- [`Indiekit.addDatabaseAdapter`](https://getindiekit.com/api/add-database-adapter)
