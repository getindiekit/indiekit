# Database adapters

A database adapter connects Indiekit to the database that holds its data. It provides the [collections](../../api/add-collection.md) that Indiekit and other plug-ins read and write.

Only one database adapter can be configured. Configuring a second throws an error when Indiekit starts.

## Official plug-ins

- [MongoDB](mongodb.md) `@indiekit/adapter-mongodb`, installed by default
- [SQLite](sqlite.md) `@indiekit/adapter-sqlite`
