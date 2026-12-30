# @indiekit/adapter-sqlite

Store Indiekit’s data in a [SQLite](https://sqlite.org) file, so that a deployment needs no database server.

## Installation

`npm install @indiekit/adapter-sqlite`

This adapter is included in the official container image, which installs every official package.

## Usage

Add `@indiekit/adapter-sqlite` to your list of plug-ins, specifying options as required:

```jsonc
{
  "plugins": ["@indiekit/adapter-sqlite"],
  "@indiekit/adapter-sqlite": {
    "file": "./indiekit.db",
  },
}
```

## Options

| Option | Type     | Description                                                                                |
| :----- | :------- | :----------------------------------------------------------------------------------------- |
| `file` | `string` | Path to the database file, or `:memory:`. _Optional_, defaults to the `SQLITE_FILE` value. |

The path can also come from the `SQLITE_FILE` environment variable, given either as a plain path or as a `file:` address. A relative path, such as `./indiekit.db` or `file:./indiekit.db`, is taken from the folder Indiekit runs in. A `file:` address is a path only: one with a query, such as `?mode=ro`, is refused.

Set `file` to `false` to run with no database.

## Only one adapter at a time

Only one database adapter can be configured. Configuring a second throws an error when Indiekit starts.

An adapter being in the `plugins` list means it is _available_, not _active_: an adapter registers only when it is configured. `@indiekit/adapter-mongodb` is installed by default, and it is configured whenever `MONGO_URL` is set. To use this adapter instead, unset `MONGO_URL`, or set that adapter’s `url` option to `false`.

## What it suits

SQLite here is a document store: each collection is a table of JSON documents, and a filter compiles to SQL over those documents. Every query runs synchronously on the main thread, because `node:sqlite` offers no asynchronous API.

Measured on one collection, a lookup by uid on a declared index costs around 11 µs whether the collection holds 100 documents or 50 000: the index makes it flat. Declare an index for a key you filter on. Without one an equality filter is a scan, costing 22 µs over 100 documents, 122 µs over 1 000, 1.2 ms over 10 000 and 5.5 ms over 50 000. Indiekit declares indexes for the collections it owns, so its own lookups are the flat case.

Every query still blocks the event loop while it runs, and SQLite takes one writer at a time. That suits a publication’s own posts and media on a single server, which is what this adapter is for. A deployment that needs more than one process against the same data wants `@indiekit/adapter-mongodb`.
