---
outline: deep
---

# `Indiekit.addDatabaseAdapter`

A database adapter opens the database that stores Indiekit’s data, and provides the [collections](add-collection.md#the-collection-api) plug-ins read and write.

## Syntax

```js
new Indiekit.addDatabaseAdapter(options);
```

## Constructor

`options`
: An object used to customise the behaviour of the plug-in, such as a connection string.

## Properties

`name`
: A string representing the name of the adapter. **Required**.

## Methods

### `init()`

Used to register the plug-in. Accepts an `Indiekit` instance and calls `Indiekit.addDatabaseAdapter(this)`.

**Register only when configured.** Listing an adapter in `plugins` means it is _available_, not _active_: Indiekit merges `plugins` by concatenation, so a user cannot remove a default plug-in. An adapter must therefore check its own options in `init()` and return without registering when it has nothing to connect to.

Only one adapter may be configured at a time. Configuring a second one throws an error at boot.

### `open()`

An async function that opens the database.

#### Return value

An object with the following values:

`database`
: An object with a `collection(name)` method returning a [collection](add-collection.md#the-collection-api), or `false` if there is no database. **Required**.

`cache`
: A [Keyv](https://keyv.org) compatible store used for caching, or `false`. _Optional_.

`close`
: An async function that closes the database and cache, and returns a promise that resolves once they are closed. **Required**.

`error`
: An `Error` explaining why the database could not be opened. _Optional_.

`fatal`
: Whether `error` should stop Indiekit starting. _Optional_, defaults to `false`.

**Report a failure; don’t throw.** If the database can’t be opened, resolve to `{ database: false, close, error }`. Indiekit then disables the features that need a database, logs the error and keeps serving.

**Mark a failure `fatal` when serving would be worse than stopping.** A database that opened but cannot be served safely — one whose migration did not finish, say — would answer some requests and fail others. Resolve to `{ database: false, close, error, fatal: true }` and Indiekit stops instead, reporting the error. Throwing does not have this effect: an adapter that throws is treated as a database that could not be opened.

## Example

```js
import { openExampleDatabase } from "example-database";

export default class ExampleAdapter {
  constructor(options = {}) {
    this.name = "Example adapter";
    this.options = options;
  }

  async open() {
    try {
      // `client.collection(name)` must return a collection that provides the
      // Collection API
      const client = await openExampleDatabase(this.options.url);

      return {
        database: client,
        close: async () => client.close(),
      };
    } catch (error) {
      return { database: false, close: async () => {}, error };
    }
  }

  init(Indiekit) {
    // Present in `plugins` is not the same as active
    if (!this.options.url) {
      return;
    }

    Indiekit.addDatabaseAdapter(this);
  }
}
```

## Verifying an adapter

The `@indiekit/database-conformance` package runs the same checks every built-in adapter must pass. Call it from a test file, with a function that opens a fresh, empty database:

```js
import { runConformance } from "@indiekit/database-conformance";

runConformance({
  name: "My adapter",
  async open() {
    // Return `{ database, close }` for a fresh, empty database
  },
});
```

## See also

- [`@indiekit/adapter-mongodb`](https://github.com/getindiekit/indiekit/tree/main/packages/adapter-mongodb) stores data in a MongoDB database.
- [`@indiekit/adapter-sqlite`](https://github.com/getindiekit/indiekit/tree/main/packages/adapter-sqlite) stores data in a SQLite file.
