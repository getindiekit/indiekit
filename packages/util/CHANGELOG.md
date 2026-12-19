# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [1.0.0-beta.32](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.31...v1.0.0-beta.32) (2026-12-19)

### Bug Fixes

* **util:** handle space-separated datetimes ([509208d](https://github.com/getindiekit/indiekit/commit/509208d7fabfc0c376f68439b5643ceb561ea091))
* **util:** support client time zone when rendering date tokens ([16f69ff](https://github.com/getindiekit/indiekit/commit/16f69ff3aec2c05d2c95d80d5a9453dc68d0984c)), closes [#1025](https://github.com/getindiekit/indiekit/issues/1025)

### Features

* **util:** add getSecret method ([d96c697](https://github.com/getindiekit/indiekit/commit/d96c6971de32309c91ea04dd30643bfd0c6d84d2))

# [1.0.0-beta.30](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.29...v1.0.0-beta.30) (2026-10-11)

### Bug Fixes

* **util:** return correct page when paging backwards ([38fab19](https://github.com/getindiekit/indiekit/commit/38fab191d3245838b07fa298acbf816e2f6dff1d))
* **util:** throw getting canonical URL from path without base URL ([525ebe3](https://github.com/getindiekit/indiekit/commit/525ebe38cd13cc6d726b654d8efc2500e687c394))

### Features

* **endpoint-microsub:** add core Microsub server with channels and timeline ([b6a74a5](https://github.com/getindiekit/indiekit/commit/b6a74a5a49355aac879ed6d6cd1e38cda28f6b01)), closes [#975](https://github.com/getindiekit/indiekit/issues/975)
* **util:** paginate on properties.uid ([b2a1d2f](https://github.com/getindiekit/indiekit/commit/b2a1d2f27395fa7776cdc4b23ad40a85b33cc2bb))
* **util:** provide clearer debug message when connecting to mongodb ([8b8a351](https://github.com/getindiekit/indiekit/commit/8b8a3512d3464569963912629c851fa5a14f3562))
* **util:** remove getObjectId helper ([5827617](https://github.com/getindiekit/indiekit/commit/58276178849bda7b0936bc5afb78adaf6bff5c28))

# [1.0.0-beta.29](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.28...v1.0.0-beta.29) (2026-08-16)

### Bug Fixes

* **util:** correctly provide timeZone option when formatting dates ([beda3c0](https://github.com/getindiekit/indiekit/commit/beda3c023c08bdc28377ff28fbba04a71111f438))

### Features

* **util:** add getDateTokenValues method ([50a5ad9](https://github.com/getindiekit/indiekit/commit/50a5ad9b7534bd14c4b46d8b219fcba906e7f14a))
* **util:** add getMongodbClient method ([cac3822](https://github.com/getindiekit/indiekit/commit/cac3822296121eefc2d4611dbcf6ab8ef3ea33ed))

# [1.0.0-beta.28](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.27...v1.0.0-beta.28) (2026-07-04)

**Note:** Version bump only for package @indiekit/util

# [1.0.0-beta.25](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.24...v1.0.0-beta.25) (2025-12-24)

**Note:** Version bump only for package @indiekit/util

# [1.0.0-beta.21](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.20...v1.0.0-beta.21) (2025-04-13)

### Bug Fixes

* **util:** sanitise nested values ([e70b9a7](https://github.com/getindiekit/indiekit/commit/e70b9a7ed448656e038b16db98fae5fb5d1a9a89))

# [1.0.0-beta.20](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.19...v1.0.0-beta.20) (2025-03-29)

### Bug Fixes

* **util:** date-fns tz function doesn’t accept ‘Z’ time zone designator ([231c5fa](https://github.com/getindiekit/indiekit/commit/231c5fa4dc88a5d8d0d11f79a7faae8919dfb5ee))

### Features

* **util:** excerpt string ([8caecf6](https://github.com/getindiekit/indiekit/commit/8caecf6544f6f92c9e48fba0d2be2552e7c3a9c9))
* **util:** formatLocalToZonedDate helper ([361fe13](https://github.com/getindiekit/indiekit/commit/361fe135160db66c233a2a29b0b84e97aec2c7b8))
* **util:** remove getTimeZoneDesignator and getTimeZoneOffset helpers ([742898d](https://github.com/getindiekit/indiekit/commit/742898db2b461c13396026571fcc0cf04f061798))
* **util:** sha1 hash ([e146fe2](https://github.com/getindiekit/indiekit/commit/e146fe2e5d65c0c9fea9855720b701fb109a5462))

# [1.0.0-beta.19](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.18...v1.0.0-beta.19) (2024-10-08)

### Features

* **util:** md5 ([b09a8c4](https://github.com/getindiekit/indiekit/commit/b09a8c444b92d974cde3a9b3b98e2d80b3f8465b))

# [1.0.0-beta.18](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.17...v1.0.0-beta.18) (2024-08-25)

**Note:** Version bump only for package @indiekit/util

# [1.0.0-beta.16](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.15...v1.0.0-beta.16) (2024-04-19)

### Bug Fixes

* pass timeZone to date format filter ([3202fe9](https://github.com/getindiekit/indiekit/commit/3202fe9a53f2ada93c8266ce5303738f8a1fff6a))

# [1.0.0-beta.15](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.14...v1.0.0-beta.15) (2024-04-19)

### Features

* **util:** enable date formatter to accept upstream timeZone option ([16af3b9](https://github.com/getindiekit/indiekit/commit/16af3b90aca779a5b21aed7f76e961e9c4d6f412))

# [1.0.0-beta.10](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.9...v1.0.0-beta.10) (2024-04-08)

**Note:** Version bump only for package @indiekit/util

# [1.0.0-beta.8](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.7...v1.0.0-beta.8) (2024-03-03)

### Bug Fixes

* **util:** validate that media item is url ([194c291](https://github.com/getindiekit/indiekit/commit/194c2914f927f6f0c5b8aad70ecfc28ad19255ee))

### Features

* move post type validation into plug-ins via api method ([7e396bf](https://github.com/getindiekit/indiekit/commit/7e396bf961c60f122062e8f92fbf2440c05bd1bd))
* **util:** isDate ([ae7b907](https://github.com/getindiekit/indiekit/commit/ae7b907c57e2a6c40b39eaa3cfd634142bd09a1a))
* **util:** regex for geographic location coordinates ([1eb1456](https://github.com/getindiekit/indiekit/commit/1eb1456f927724e442d389d870c68acb4125505b))
* **util:** santise ([2c91f5d](https://github.com/getindiekit/indiekit/commit/2c91f5d54cff3ae3d751c03bbaa18c5bd24a766c))
* **util:** validation schemes ([833a3b7](https://github.com/getindiekit/indiekit/commit/833a3b727e331bb5f73f6673501d99fae5712876))

# [1.0.0-beta.6](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.5...v1.0.0-beta.6) (2023-11-06)

### Bug Fixes

* **util:** add mongodb as a dependency. fixes [#658](https://github.com/getindiekit/indiekit/issues/658) ([e8fd8ce](https://github.com/getindiekit/indiekit/commit/e8fd8ce87bc059b86f030db75a59f63989b60e48))

### Features

* pass all options to slugify util ([01c4542](https://github.com/getindiekit/indiekit/commit/01c45423beceddcaa2fbbf42243a26faf79286e1))
* require node.js v20 ([4785170](https://github.com/getindiekit/indiekit/commit/47851702ebbc1372c468cedfecbc05e1111605ff))
* **util:** format a date as local date ([ca1ad47](https://github.com/getindiekit/indiekit/commit/ca1ad47775f8e9c20d1d6d387e45fe0d651af5d6))
* **util:** get object id ([447b2a7](https://github.com/getindiekit/indiekit/commit/447b2a7949f947634ebb4f8a3132b44266a2ff87))
* **util:** get offset minutes from time zone name ([66a5cc4](https://github.com/getindiekit/indiekit/commit/66a5cc4a22ff9bc4f6195817ed20ca0c009f8d31))
* **util:** remove isUrl util ([59dd42e](https://github.com/getindiekit/indiekit/commit/59dd42e3db529318b3a7cd7bbdbb2c4e105a8cc4))

# [1.0.0-beta.5](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.4...v1.0.0-beta.5) (2023-08-04)

### Features

* **util:** add util package ([d0de454](https://github.com/getindiekit/indiekit/commit/d0de454315fac4f7556a5ddfd21c5dafa7401afd))
* **util:** formatDate ([062fa6a](https://github.com/getindiekit/indiekit/commit/062fa6ac9218daaf8393902164c385bc530c93fa))
* **util:** getCanonicalUrl ([52501dc](https://github.com/getindiekit/indiekit/commit/52501dc5cbddcc63095ffedbb81eba2def11ff78))
* **util:** getCursor ([52bb680](https://github.com/getindiekit/indiekit/commit/52bb6801dfedbb8611364a81d06a00523d8b4789))
* **util:** getDate ([2bb29d1](https://github.com/getindiekit/indiekit/commit/2bb29d130ee8a0412a0078dcc7eb94019d9b8475))
* **util:** getServerTimeZone ([7049e9a](https://github.com/getindiekit/indiekit/commit/7049e9a28eee77f714a3b33ee2e5fd7c38a68194))
* **util:** isSameOrigin ([bd14d3b](https://github.com/getindiekit/indiekit/commit/bd14d3b04d14e1e6862f7bbb983cfc969cba7483))
* **util:** isUrl ([3973ae5](https://github.com/getindiekit/indiekit/commit/3973ae536b4d94d07b37373dc416cda49a500a65))
* **util:** randomString ([74edb07](https://github.com/getindiekit/indiekit/commit/74edb0761f469cebe46db8b7b1433f3bccc127d1))
* **util:** slugify ([52c56c5](https://github.com/getindiekit/indiekit/commit/52c56c588b3ba1413b5387bef7acfac21bf42262))
* **util:** supplant ([d3bf184](https://github.com/getindiekit/indiekit/commit/d3bf1849485107aad81fca6f166f12e0da6eba38))
