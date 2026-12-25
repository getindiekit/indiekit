# @indiekit/adapter-mongodb

Store Indiekit’s data in [MongoDB](https://www.mongodb.com).

## Installation

`npm install @indiekit/adapter-mongodb`

> [!NOTE]
> This package is installed alongside `@indiekit/indiekit`

## Usage

To customise the behaviour of this plug-in, add `@indiekit/adapter-mongodb` to your configuration, specifying options as required:

```jsonc
{
  "@indiekit/adapter-mongodb": {
    "url": "mongodb://localhost:27017/indiekit",
  },
}
```

## Options

| Option | Type     | Description                                                       |
| :----- | :------- | :---------------------------------------------------------------- |
| `url`  | `string` | Connection string. _Optional_, defaults to the `MONGO_URL` value. |

> [!WARNING]
> This value may contain private information such as a username and password. Store this value in an environment variable which can only be seen by you and the application.

To use a specifically named database, include this in your path (the default database name is `indiekit`). For example, `mongodb://mongodb0.example.com:27017/custom-name`.

The connection string can also come from the `MONGO_URL` environment variable.

Set `url` to `false` to run with no database, even where `MONGO_URL` is set.

## Only one adapter at a time

Only one database adapter can be configured. Configuring a second throws an error when Indiekit starts.

An adapter being in the `plugins` list means it is _available_, not _active_: an adapter registers only when it is configured. This is why `@indiekit/adapter-mongodb` being installed by default doesn’t stop you using a different adapter.
