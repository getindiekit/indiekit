# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [1.0.0-beta.32](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.31...v1.0.0-beta.32) (2026-12-19)

### Bug Fixes

* **indiekit:** don’t replace default configuration with undefined values ([f7567c4](https://github.com/getindiekit/indiekit/commit/f7567c4a53d5ad4f3b57f77eb44a0b0792792318))
* **indiekit:** fall back to English for an untranslated key ([0c42baf](https://github.com/getindiekit/indiekit/commit/0c42baff02fed0700f11c05eb1dc94f6a99276d0))
* **indiekit:** leave out endpoints that aren’t configured ([696dcb3](https://github.com/getindiekit/indiekit/commit/696dcb3795f8c29adee1aa13aaf3ce6af2db4544))
* **indiekit:** send the token to introspect in the request body ([871d174](https://github.com/getindiekit/indiekit/commit/871d1746a5a793b958c4a082f8029c5761ca3876))
* **indiekit:** use application.port when --port isn't given ([4c1cf84](https://github.com/getindiekit/indiekit/commit/4c1cf84d261e38b6af4f7d6a9bb3f5452b3f7609))
* **tests:** satisfy strict types in session and auth tests ([c8740e4](https://github.com/getindiekit/indiekit/commit/c8740e486eb8fa2f0f89811b65c9ff50dacf5dd2))

### Features

* **frontend:** derive primary colour variants in CSS ([8295275](https://github.com/getindiekit/indiekit/commit/82952759be6593e1712a9a9b54356b6ba3d70c65))
* **indiekit:** allow serving from a subpath ([9b45947](https://github.com/getindiekit/indiekit/commit/9b45947bcecabee9ac15fa49c97bbdfccd189b0f)), closes [#1037](https://github.com/getindiekit/indiekit/issues/1037)
* **indiekit:** check time zone setting at startup ([aa1c9c1](https://github.com/getindiekit/indiekit/commit/aa1c9c166c7e34e2bb6c0cf7a74e862f2ca447a4))
* **indiekit:** remove private internal routing method ([14250a4](https://github.com/getindiekit/indiekit/commit/14250a463ee12b8c5a174c8a23bfbb68809e2b00))

# [1.0.0-beta.31](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.30...v1.0.0-beta.31) (2026-10-11)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.30](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.29...v1.0.0-beta.30) (2026-10-11)

### Bug Fixes

* **indiekit:** accept local redirect paths containing - . and % ([f326f60](https://github.com/getindiekit/indiekit/commit/f326f60636b5220fe89ec88a730ff6ac246a3299))
* **indiekit:** advertise the userinfo endpoint as an absolute URL ([fcad0d3](https://github.com/getindiekit/indiekit/commit/fcad0d32bc243e24501d8e10a0591f260db56350))
* **indiekit:** derive application URL from each request ([2e20ad0](https://github.com/getindiekit/indiekit/commit/2e20ad0ce97fba338728cf7b996af66cd77adbfe))
* **indiekit:** make the uid backfill resumable and concurrency-safe ([8b9fb87](https://github.com/getindiekit/indiekit/commit/8b9fb87310b14ac4049bf86f5c935247f8a9df0e))
* **indiekit:** only send stack traces and error causes in development ([5df480a](https://github.com/getindiekit/indiekit/commit/5df480a01b996441bd3fca765bd60ec277c2dfc2))
* **indiekit:** trace the uid backfill even when it's a no-op ([9058317](https://github.com/getindiekit/indiekit/commit/9058317b802fe0d606b0529fbd8f3cade1ec18b3))
* only use a status code from an Indiekit error ([1dfa574](https://github.com/getindiekit/indiekit/commit/1dfa574bc8b3d38779b165d1a2a7ece868ff13f0))
* return 401 for GET requests with invalid bearer token ([69910bf](https://github.com/getindiekit/indiekit/commit/69910bfaa2b89146a1168c705ff413e771240f89)), closes [#825](https://github.com/getindiekit/indiekit/issues/825)

### Features

* **endpoint-microsub:** add core Microsub server with channels and timeline ([b6a74a5](https://github.com/getindiekit/indiekit/commit/b6a74a5a49355aac879ed6d6cd1e38cda28f6b01)), closes [#975](https://github.com/getindiekit/indiekit/issues/975)
* **indiekit:** add a UUIDv7 backfill for posts without a uid ([2581772](https://github.com/getindiekit/indiekit/commit/2581772c373b4151b27523b3742e879fb6210a51))
* **indiekit:** backfill missing uids before serving requests ([59b0ff2](https://github.com/getindiekit/indiekit/commit/59b0ff230a658e9691f784b7b977c3aebb6fd42b))
* **indiekit:** declare a collection's indexes with addCollection ([df0b8f8](https://github.com/getindiekit/indiekit/commit/df0b8f8650908b055002d0d0a1de16a8c1ea30e6))
* **indiekit:** index post and media data on properties.uid ([42fe338](https://github.com/getindiekit/indiekit/commit/42fe33865b2527b6456c0b8b0aa967516a9b2784))
* **indiekit:** log full error when getting serviceworker.js ([ed98b43](https://github.com/getindiekit/indiekit/commit/ed98b434aa76d46d034997ba55d4545c7bee0d60))
* **indiekit:** make homepage guidance simpler and remove mention of Micropub ([526ed5d](https://github.com/getindiekit/indiekit/commit/526ed5d9397f1b0957657094b41cd41706e6153c))
* **indiekit:** show more configured endpoints in homepage guidance ([5637cf4](https://github.com/getindiekit/indiekit/commit/5637cf472be50c45ce35db206056b3676b3b4ec0))

# [1.0.0-beta.29](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.28...v1.0.0-beta.29) (2026-08-16)

### Features

* **indiekit:** use getMongodbClient utility method ([2d9f4f2](https://github.com/getindiekit/indiekit/commit/2d9f4f273d6116eb751baad4c8a9088ea6911ebc))

# [1.0.0-beta.28](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.27...v1.0.0-beta.28) (2026-07-04)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.27](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.26...v1.0.0-beta.27) (2026-03-07)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.25](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.24...v1.0.0-beta.25) (2025-12-24)

### Bug Fixes

* **indiekit:** only return configured post types. fixes [#795](https://github.com/getindiekit/indiekit/issues/795) ([3e58b87](https://github.com/getindiekit/indiekit/commit/3e58b8784e6f5ac7512a35b63204a9d4a521cbf0))
* **indiekit:** use correct locale for error validation strings. fixes [#796](https://github.com/getindiekit/indiekit/issues/796) ([7c399af](https://github.com/getindiekit/indiekit/commit/7c399af2a356a4b479db41eeaff1d05181dc81a9))

### Features

* add Brazilian Portuguese localisation from Bruno Pulis ([bd86503](https://github.com/getindiekit/indiekit/commit/bd86503da1970b7276b277c077cb2e2161f4e5c8))
* **indiekit:** redirect to new password form if no password secret set ([0d24f03](https://github.com/getindiekit/indiekit/commit/0d24f03a7831e6d2bc1ce3c6ef7d7d16e8f6cd50))

# [1.0.0-beta.24](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.23...v1.0.0-beta.24) (2025-07-11)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.23](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.22...v1.0.0-beta.23) (2025-07-06)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.21](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.20...v1.0.0-beta.21) (2025-04-13)

### Bug Fixes

* **indiekit:** correct conditional check for configured channels on status page ([54fc3f1](https://github.com/getindiekit/indiekit/commit/54fc3f106dd79fab36737d4febcb446eb0c1ba9e))
* **indiekit:** correct conditional check for configured syndication targets on status page ([944d2da](https://github.com/getindiekit/indiekit/commit/944d2da9f41c4a42c2f27a9f680b96912d06aa82))

### Features

* add Italian localisation ([8204b7d](https://github.com/getindiekit/indiekit/commit/8204b7dca75ed747d0851fa9c283057c51da5186))

# [1.0.0-beta.20](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.19...v1.0.0-beta.20) (2025-03-29)

### Bug Fixes

* **indiekit:** faster algorithm for asset hashes ([7fc81ab](https://github.com/getindiekit/indiekit/commit/7fc81aba0c172b846abb9ce07b0e9769fc6954de))
* **indiekit:** get installed plug-ins for list view ([a80f389](https://github.com/getindiekit/indiekit/commit/a80f3893a57eb738ab40928d9798f06afbc94012))
* **indiekit:** show plugin description on list cards ([9ecf68a](https://github.com/getindiekit/indiekit/commit/9ecf68a5673dd59f7d11d3f8772f19e8c54e2538))
* **indiekit:** show plugin information on status cards ([be413d8](https://github.com/getindiekit/indiekit/commit/be413d887a0b62c08e6b8494b5adcbed375d8381))

### Features

* addCollection API method ([d92026c](https://github.com/getindiekit/indiekit/commit/d92026cda47bc20e46a4de7368617a7ca792fb9f))
* **indiekit:** channels ([de0183c](https://github.com/getindiekit/indiekit/commit/de0183c272119763caa4b03316534870a78b5f80))
* **indiekit:** remove configurable session middleware ([d92c4d3](https://github.com/getindiekit/indiekit/commit/d92c4d3e61be83f2a1f300576c584e99d694cd5d))
* **indiekit:** set session secret using environment variable ([8ca0c34](https://github.com/getindiekit/indiekit/commit/8ca0c340dac2c5ac1dfd74045f8d3c467ad36324))

# [1.0.0-beta.19](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.18...v1.0.0-beta.19) (2024-10-08)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.18](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.17...v1.0.0-beta.18) (2024-08-25)

### Features

* **indiekit:** add debug logs to troubleshoot Indiekit/Express server configuration ([d02b5b8](https://github.com/getindiekit/indiekit/commit/d02b5b8c6e0ac9711592ba210766a9d43a46cb3f))
* **indiekit:** add debug logs to troubleshoot the connection to MongoDB ([20bc5a3](https://github.com/getindiekit/indiekit/commit/20bc5a377d86056c96754261c56b72e82532a89e))
* **indiekit:** client metadata endpoint ([7a36846](https://github.com/getindiekit/indiekit/commit/7a3684666ed7df2fedaa2f4927b5d6882f96d0e5))

# [1.0.0-beta.17](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.16...v1.0.0-beta.17) (2024-05-11)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.16](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.15...v1.0.0-beta.16) (2024-04-19)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.15](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.14...v1.0.0-beta.15) (2024-04-19)

### Features

* add Hindi localisation from Sesa Malinda ([3fb8e5c](https://github.com/getindiekit/indiekit/commit/3fb8e5c619ae73a4820e3a61b320472e70e403d7))

# [1.0.0-beta.14](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.13...v1.0.0-beta.14) (2024-04-16)

### Bug Fixes

* **indiekit:** remove database requirement check from shortcuts ([e6b2099](https://github.com/getindiekit/indiekit/commit/e6b209999dc714b913858c4fc674f95c6690cc76))

### Features

* **indiekit:** add theme_color and background_color to web app manifest ([b1ffaf5](https://github.com/getindiekit/indiekit/commit/b1ffaf5e9adfbca0f663123f30ec7887933ec0b3))
* **indiekit:** maskable app icon ([6fabca3](https://github.com/getindiekit/indiekit/commit/6fabca31e08c9daae896bd35a8aec9367b736a8b))
* **indiekit:** robots.txt ([e6bac12](https://github.com/getindiekit/indiekit/commit/e6bac12d05bb678f629171f82bbedc32b33fc96f))
* **indiekit:** shortcut icons ([5229634](https://github.com/getindiekit/indiekit/commit/522963416d76da8d530e9c8af565aad794d1e8ff))
* **indiekit:** update web app manifest ([da11b4f](https://github.com/getindiekit/indiekit/commit/da11b4fad126ceb793476e5ebefc5d0b3538f559))
* **indiekit:** use service worker ([fac293a](https://github.com/getindiekit/indiekit/commit/fac293adb0450b2b62107355b7f75e9715ea08f1))

# [1.0.0-beta.13](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.12...v1.0.0-beta.13) (2024-04-10)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.12](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.11...v1.0.0-beta.12) (2024-04-09)

### Bug Fixes

* **indiekit:** correctly resolve media store fallback ([dcd42ee](https://github.com/getindiekit/indiekit/commit/dcd42ee0e4e746c17dc6fad2c3fe180c8191984a))

# [1.0.0-beta.11](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.10...v1.0.0-beta.11) (2024-04-09)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.10](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.9...v1.0.0-beta.10) (2024-04-08)

### Bug Fixes

* **indiekit:** add conditional for error cause message ([97cd803](https://github.com/getindiekit/indiekit/commit/97cd803e6ad26a42fbddf83bc045c1e6fbe40db3))
* **indiekit:** update swedish localisation strings ([6cff940](https://github.com/getindiekit/indiekit/commit/6cff9403d00bbcc7239014745bc60f4e8989eb87))

### Features

* **frontend:** use application css and js paths ([d235828](https://github.com/getindiekit/indiekit/commit/d2358287afd8b6e8bafce8bef1adc3130c4ca605))
* **indiekit:** add shortcuts ([02b3a8d](https://github.com/getindiekit/indiekit/commit/02b3a8d4ebbec19e58b2ddd81ecc2f768aa1daec))
* **indiekit:** configure separate media store for a publication ([a08392f](https://github.com/getindiekit/indiekit/commit/a08392ff4bb381810f658d30865eb0082699cb3a))
* **indiekit:** don’t send x-powered-by header ([b797b2b](https://github.com/getindiekit/indiekit/commit/b797b2b208fa944af2556337041ec060ef9974ee))
* **indiekit:** expire session cookie after 7 days ([91a08c7](https://github.com/getindiekit/indiekit/commit/91a08c744024d9e24636f70a245c8165bb190df9))
* **indiekit:** fingerprint and immutably caching for css and js assets ([343b8ec](https://github.com/getindiekit/indiekit/commit/343b8ec7fbb8515f8bfc69c75c51a802a71f0377))
* **indiekit:** localised scopes ([fe4e98d](https://github.com/getindiekit/indiekit/commit/fe4e98d61d635f9f4db20f611d31fe150f7fcbf8))
* **indiekit:** remove mentions of IndieAuth from login view ([d78aac8](https://github.com/getindiekit/indiekit/commit/d78aac8094d80cefd14ae493966ca0b28b98b31c))
* **indiekit:** set 7 day cache on static assets ([1b7992d](https://github.com/getindiekit/indiekit/commit/1b7992deb323cd85bd93b1235fd21608b9e12e73))
* **indiekit:** set 7 day cache on web manifest ([320fd0a](https://github.com/getindiekit/indiekit/commit/320fd0aae420480988ff7d40b85786e7ad28b7d5))
* **indiekit:** use compression on responses ([7884249](https://github.com/getindiekit/indiekit/commit/788424971141a2a0f80d4e262347b7c1c364ccb0))

# [1.0.0-beta.9](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.8...v1.0.0-beta.9) (2024-03-10)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.8](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.7...v1.0.0-beta.8) (2024-03-03)

### Bug Fixes

* **indiekit:** add default post type dependencies ([48b586e](https://github.com/getindiekit/indiekit/commit/48b586ee3dae4e46e6857ca6fe2b0b396a9571ff))
* **indiekit:** add post type name if not provided ([dedae13](https://github.com/getindiekit/indiekit/commit/dedae13aca586002412182d831a3e54a398fb04d))
* **indiekit:** check for database before querying for posts ([f957218](https://github.com/getindiekit/indiekit/commit/f957218cc8dcd3445c7553382d5eeebcf2b39792))
* **indiekit:** get localised plug-in strings from response.locals ([8858ba4](https://github.com/getindiekit/indiekit/commit/8858ba4fe719126055c07c980eecbfc640e98473))
* **indiekit:** log don’t throw request cache errors ([16877da](https://github.com/getindiekit/indiekit/commit/16877da08b784ec33bf9a584177b152249a67b1f))

### Features

* add swedish localisation from [@carlrafting](https://github.com/carlrafting) ([37f2124](https://github.com/getindiekit/indiekit/commit/37f2124dabbf6272ebb94a90f17c7758a9962a37))
* **indiekit:** add default post type properties ([1368667](https://github.com/getindiekit/indiekit/commit/1368667fd29e2642373917e09e0452bd304701e7))
* **indiekit:** default h value to entry ([77f8d70](https://github.com/getindiekit/indiekit/commit/77f8d70695bd1268bf1357082a273492e6897eac))
* **indiekit:** gracefully shutdown server ([bbf2f8b](https://github.com/getindiekit/indiekit/commit/bbf2f8b847273678f71ca15f64ec0d5fe6d559a8))
* **indiekit:** improve mongo connection error notifications ([c42225b](https://github.com/getindiekit/indiekit/commit/c42225be850c9f412810c4da0ce03ca9a6e42e64))
* **indiekit:** keep ‘indiekit’ as default database name ([78ac4a8](https://github.com/getindiekit/indiekit/commit/78ac4a89dae608baccecc961148c027ad724f45d))
* **indiekit:** remove superfluous heading on plug-in view ([c9d572c](https://github.com/getindiekit/indiekit/commit/c9d572c08e4a43fdc8d0ef8835335385550087e8))
* **indiekit:** remove theme_color from web app manifest ([ef9f019](https://github.com/getindiekit/indiekit/commit/ef9f019551dd2cce02b2334cd6e967690a0b73ad))
* **indiekit:** translate plug-in options heading ([5975b61](https://github.com/getindiekit/indiekit/commit/5975b61f2539d3f5a7f25bc537582a4b5df719d3))
* **indiekit:** update app icon ([6a98b44](https://github.com/getindiekit/indiekit/commit/6a98b44e1a89077a425dcbfd6e9ac9ad56ed3e1d))
* **indiekit:** update link to documentation ([ded4559](https://github.com/getindiekit/indiekit/commit/ded45596378c99f7cb3a06e8ce6d1417d6254095))
* move post type validation into plug-ins via api method ([7e396bf](https://github.com/getindiekit/indiekit/commit/7e396bf961c60f122062e8f92fbf2440c05bd1bd))
* move post types into plug-ins ([841bce1](https://github.com/getindiekit/indiekit/commit/841bce15406c79edac3377c9632c6c3cc86a7d7d))
* **preset-jekyll:** support configured post types ([e3891fa](https://github.com/getindiekit/indiekit/commit/e3891fa68a80339620c7b479506085ba64a3d2e8))
* remove need for plugins to provide id value ([a866ec0](https://github.com/getindiekit/indiekit/commit/a866ec053db79d368cfa9cee197521723e39a59b))
* remove need for plugins to provide meta value ([833893e](https://github.com/getindiekit/indiekit/commit/833893e0fd45747abbd44695182d889de190830c))

# [1.0.0-beta.7](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.6...v1.0.0-beta.7) (2023-11-07)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-beta.6](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.5...v1.0.0-beta.6) (2023-11-06)

### Features

* add Latin American Spanish localisation from Claudia Botero ([8898656](https://github.com/getindiekit/indiekit/commit/8898656ab4b90c25321b6cd4aa3354eb76babc26))
* **indiekit:** add share_target to web app manifest ([6fa88d1](https://github.com/getindiekit/indiekit/commit/6fa88d19a47e9f67e3626eef2b3a172b86e0d9a7))
* **indiekit:** web app manifest ([cd57f2c](https://github.com/getindiekit/indiekit/commit/cd57f2c5ac736ee99191d152543ac393ffd04d13))
* require node.js v20 ([4785170](https://github.com/getindiekit/indiekit/commit/47851702ebbc1372c468cedfecbc05e1111605ff))

# [1.0.0-beta.5](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.4...v1.0.0-beta.5) (2023-08-04)

### Bug Fixes

* **indiekit:** always return a status code to template ([786f128](https://github.com/getindiekit/indiekit/commit/786f128a22981c3644a5ed9b360cc9d5ca407fab))

### Features

* **indiekit:** move plug-in icon to heading ([5f81502](https://github.com/getindiekit/indiekit/commit/5f8150257c965f1c91de7041eef3f65b1b1f6701))
* **indiekit:** plug-in presentation in server status ([e315635](https://github.com/getindiekit/indiekit/commit/e315635292e063fd1a923f32379f36c45c440348))
* **indiekit:** remove express proxy trust ([0d56d7d](https://github.com/getindiekit/indiekit/commit/0d56d7d39da2465d89a34ace666fd22ef107151b))
* **indiekit:** restore express proxy trust ([ef89611](https://github.com/getindiekit/indiekit/commit/ef89611a37f3094aeddf4c0ee99aed29a1535581))
* update french localisation strings ([b649a77](https://github.com/getindiekit/indiekit/commit/b649a77809af34072776af3b89fa4a0d1190e098))

# [1.0.0-beta.4](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.3...v1.0.0-beta.4) (2023-07-02)

### Bug Fixes

* **indiekit:** correct minimum node version ([38be651](https://github.com/getindiekit/indiekit/commit/38be651d730c37f006761112c41c992cad0ac214))
* **indiekit:** plug-in icon size ([e7d7fc2](https://github.com/getindiekit/indiekit/commit/e7d7fc2bba266b4e6ce8b8be5ce6b54a10ea21df))
* **indiekit:** remove deprecated connection value ([7d66a10](https://github.com/getindiekit/indiekit/commit/7d66a10c70257a4ae7e6b7c3b95985eda66abd39))
* **indiekit:** remove deprecated MongoClient option ([5e3deb9](https://github.com/getindiekit/indiekit/commit/5e3deb9873e042e8d0b4a3e4dd37242d52e7e207))
* **indiekit:** remove param on toString ([6be7582](https://github.com/getindiekit/indiekit/commit/6be7582b455286ce95f9ebfcabafb5a98a1dc3be))
* **indiekit:** use string for cookieSession secret ([d628aa1](https://github.com/getindiekit/indiekit/commit/d628aa1a487259fcad277e43ceb84a4af5d4cb17))
* minimum cosmiconfig version ([9bce515](https://github.com/getindiekit/indiekit/commit/9bce515a0b59fbc937500b1f44cc2c12785aceb2))

### Features

* enable async configuration ([f2aa036](https://github.com/getindiekit/indiekit/commit/f2aa03689085da4757e7cd279b82c921ab6058ee))
* **indiekit:** log errors ([e415ce6](https://github.com/getindiekit/indiekit/commit/e415ce6a4f5b3658e29221980063afa8de3d4bc1))
* **indiekit:** use token introspection endpoint ([712e0ac](https://github.com/getindiekit/indiekit/commit/712e0ac21b836cc8c68f40487e98e2a67466f0ee))
* move timeZone option to application ([a72ff74](https://github.com/getindiekit/indiekit/commit/a72ff74a0e32bf56b1cd697cb3989dee3be99b17))
* show stack in frontend error messages ([28f6d3f](https://github.com/getindiekit/indiekit/commit/28f6d3fc976cd15413ed079015da4e2ddb9b6365))

# [1.0.0-beta.3](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.2...v1.0.0-beta.3) (2023-05-19)

### Bug Fixes

* **indiekit:** decode url before testing if valid ([f9f4202](https://github.com/getindiekit/indiekit/commit/f9f4202d4dd7822a4a365158b04dd0e515eac829))
* **indiekit:** use fallback post type icon on status page ([5434ac2](https://github.com/getindiekit/indiekit/commit/5434ac2af7970bc28d1b6a7d836f2dcbf2f6eb89))

### Features

* add simplified chinese ([70cbb8b](https://github.com/getindiekit/indiekit/commit/70cbb8b773e59f4fa8c8eed47486a5ebaf2dbcf9))

# [1.0.0-beta.2](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.1...v1.0.0-beta.2) (2023-01-12)

### Bug Fixes

* **indiekit:** enable debugging when debug flag set ([ab00b34](https://github.com/getindiekit/indiekit/commit/ab00b34a96ceda8147e8c5878cdb9205df372222))
* **indiekit:** use string not boolean to indicate current navigation item ([8777bd0](https://github.com/getindiekit/indiekit/commit/8777bd04b7af6062e8e2a2455cb013ab1988af29))

# [1.0.0-beta.1](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.0...v1.0.0-beta.1) (2022-12-28)

### Bug Fixes

- boolean value for readonly attribute ([00e7691](https://github.com/getindiekit/indiekit/commit/00e769179d607b29feb5ae61c050d7c6baf74797))
- use MONGO_URL env variable if specified ([38ecc55](https://github.com/getindiekit/indiekit/commit/38ecc5575d2b4eedcaf08baf9b69380be6cf672f)), closes [getindiekit/indiekit#556](https://github.com/getindiekit/indiekit/issues/556)

### Features

- improved french translation ([33d25cc](https://github.com/getindiekit/indiekit/commit/33d25ccd243917caa2069b56a9234b53ac3b555d))
- improved french translation ([aa12036](https://github.com/getindiekit/indiekit/commit/aa12036cff7c04b47396525c5b08ba29df005eb2))

# [1.0.0-beta.0](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.18...v1.0.0-beta.0) (2022-12-17)

### Bug Fixes

- **indiekit:** don’t use a grid to list installed plug-ins ([a03d572](https://github.com/getindiekit/indiekit/commit/a03d572f93d592d7bd935bcab65ab5480d5cf40b))
- **indiekit:** persist scope and token across views ([d8f0894](https://github.com/getindiekit/indiekit/commit/d8f0894d90db3738dbf099b951eb1a60e22eddbf))

### Features

- update locale catalogs ([ff4fecd](https://github.com/getindiekit/indiekit/commit/ff4fecdd200aa6cd7839475a5050426cd60f1b2f))

# [1.0.0-alpha.18](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.17...v1.0.0-alpha.18) (2022-12-14)

### Bug Fixes

- **indiekit:** always show access token on status page ([f7457ae](https://github.com/getindiekit/indiekit/commit/f7457ae06cef3fd958b968d476d01bf0d4a89d3a))
- **indiekit:** remove fieldset from login view ([84b04ac](https://github.com/getindiekit/indiekit/commit/84b04acaae4efebbef0fdebc294f351a3be78b0c))

### Features

- **indiekit:** indicate current navigation item ([a8a492a](https://github.com/getindiekit/indiekit/commit/a8a492ab45c7901a78c9a1f67fe88c408e1ff9ba))

# [1.0.0-alpha.17](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.16...v1.0.0-alpha.17) (2022-12-07)

### Bug Fixes

- **indiekit:** sort categories array ([1c01e0e](https://github.com/getindiekit/indiekit/commit/1c01e0e04bc777e5a447d4c57b8e690bc3b01d07))

### Features

- **indiekit:** homepage widgets ([7446652](https://github.com/getindiekit/indiekit/commit/7446652298a00123359f8ee57212a50d652edeec))
- **indiekit:** remove json feed ([533a524](https://github.com/getindiekit/indiekit/commit/533a524f7883e031b4c976d379a5cc96695ddad4))
- **indiekit:** split homepage from server status ([f4782db](https://github.com/getindiekit/indiekit/commit/f4782db19ef1245ca4c1f7f879783482e2b27f80))
- **indiekit:** update label for delete scope ([dd52ef9](https://github.com/getindiekit/indiekit/commit/dd52ef99c249389ca2a855046cea19a7fb6be5e3))

# [1.0.0-alpha.16](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.15...v1.0.0-alpha.16) (2022-12-02)

### Bug Fixes

- **indiekit:** non-closing dt element ([c3032a5](https://github.com/getindiekit/indiekit/commit/c3032a55d67f8281b1e0ffa0b357f2b147892950))

### Features

- **indekit:** feeds ([be582d2](https://github.com/getindiekit/indiekit/commit/be582d219c803216a23a42980be7e2a2c2b4b8a5))
- **indiekit:** don’t include draft posts in feeds ([2f5f515](https://github.com/getindiekit/indiekit/commit/2f5f515cfe3e6528541a07d4ef0378e522867a92))
- **indiekit:** installed plugins. fixes [#510](https://github.com/getindiekit/indiekit/issues/510) ([296480e](https://github.com/getindiekit/indiekit/commit/296480e9e8f7d269bad1403162e345b212ecf57f))
- **indiekit:** simpler scope labels ([bc5ff7d](https://github.com/getindiekit/indiekit/commit/bc5ff7d768a3da51c2a1fbdba46dae617b614e78))
- **indiekit:** themed touch icon ([21513e4](https://github.com/getindiekit/indiekit/commit/21513e4d37c41c439823b0ad0da94ded330a5dd2))
- **indiekit:** update default theme colour ([bd7249c](https://github.com/getindiekit/indiekit/commit/bd7249c344a651ce6f6d3a087f28cc1322537b28))
- update locale catalogs ([ca0e8a9](https://github.com/getindiekit/indiekit/commit/ca0e8a902439945a71210096f0f5db9bbe97397b))

# [1.0.0-alpha.15](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.14...v1.0.0-alpha.15) (2022-11-23)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-alpha.14](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.13...v1.0.0-alpha.14) (2022-11-23)

### Bug Fixes

- add missing endpoint-auth dependency ([462c0c7](https://github.com/getindiekit/indiekit/commit/462c0c7c240a7009b42b313ab472972d171299e4))

# [1.0.0-alpha.13](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.12...v1.0.0-alpha.13) (2022-11-23)

### Bug Fixes

- **indiekit:** locale require path resolution. fixes [#497](https://github.com/getindiekit/indiekit/issues/497) ([7f708e8](https://github.com/getindiekit/indiekit/commit/7f708e88b154f384bbf76c227262aae378d142ca))
- **indiekit:** return custom post types if no preset provided. fixes [#465](https://github.com/getindiekit/indiekit/issues/465) ([5364aef](https://github.com/getindiekit/indiekit/commit/5364aef5aa730b574f14c5f1bdd32e0f927ce4d5))
- **indiekit:** use base64url encoding for code challenge ([c5db4a9](https://github.com/getindiekit/indiekit/commit/c5db4a9445351c439644558aaaa2ce792686d9f8))

### Features

- **endpoint-authorization:** indieauth endpoint. fixes [#499](https://github.com/getindiekit/indiekit/issues/499) ([b58bcce](https://github.com/getindiekit/indiekit/commit/b58bcce678b12a9cf77d4272fac981125ccdc314))
- **frontend:** consolidate login and minimal app layouts ([045ff3b](https://github.com/getindiekit/indiekit/commit/045ff3b852aa5c3db542080d41655fc4b514c1f8))
- **indiekit:** account for unauthorized user ([1cef882](https://github.com/getindiekit/indiekit/commit/1cef882fc54951f82a70f6fd857fb4170af09b1c))
- **indiekit:** better display of permitted scope ([38cb902](https://github.com/getindiekit/indiekit/commit/38cb902a50e49746747a2a406f9d2f61f01a8be4))
- **indiekit:** change order of application settings on status page ([b8de00c](https://github.com/getindiekit/indiekit/commit/b8de00c2122c12fe6c8a03c6209c9d16b8459023))
- **indiekit:** plugins can provide well-known resources ([b9a0144](https://github.com/getindiekit/indiekit/commit/b9a0144cc814761c6e7b99d5a04e1bfbb99e9875))
- **indiekit:** remove list of endpoints from status page ([5c53a18](https://github.com/getindiekit/indiekit/commit/5c53a188fb73d87f30a11216ec698948bc02d9a5))
- **indiekit:** show post type name on status page ([7e0cf31](https://github.com/getindiekit/indiekit/commit/7e0cf31e4119ebab7316f560fa46a34c017401a7))
- **token-endpoint:** remove token endpoint. fixes [#500](https://github.com/getindiekit/indiekit/issues/500) ([a3d44d7](https://github.com/getindiekit/indiekit/commit/a3d44d78deca0d2dcc210d960544e257fec1db51))
- update locale catalogs ([65c0cee](https://github.com/getindiekit/indiekit/commit/65c0ceefb0a6438f9e4de79579390fc7d2a1e861))

# [1.0.0-alpha.12](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.11...v1.0.0-alpha.12) (2022-07-15)

### Bug Fixes

- **indiekit:** fix incorrect session link being shown ([d081ed1](https://github.com/getindiekit/indiekit/commit/d081ed1b9c5726d8cf2ea008584a2966dd2505ec))
- more robust error handling when rendering views ([7909f89](https://github.com/getindiekit/indiekit/commit/7909f891279f555152672a2a636d82b9775bd9e2))

### Features

- **indekit:** use English name for unsupported language ([7eca162](https://github.com/getindiekit/indiekit/commit/7eca16287daeff9ccb80270df97d34d4cde7f54d))

# [1.0.0-alpha.11](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.10...v1.0.0-alpha.11) (2022-07-12)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-alpha.10](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.9...v1.0.0-alpha.10) (2022-07-12)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-alpha.9](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.8...v1.0.0-alpha.9) (2022-07-12)

### Features

- add Polish localisation from Arookei The Wolf ([5432ddd](https://github.com/getindiekit/indiekit/commit/5432ddd6a2095e7f4fc09ec8517cee8bffdf17a2))
- add Serbian localisation from Anđela Radojlović ([ab54ef7](https://github.com/getindiekit/indiekit/commit/ab54ef74a07f3c7c35aed4959b3addb3f3330fbf))
- **frontend:** add localised title to notifications ([101a416](https://github.com/getindiekit/indiekit/commit/101a41672399056f062d7fb4ef075d505df1fb09))
- **frontend:** use stimulus to enhance components ([b9d05da](https://github.com/getindiekit/indiekit/commit/b9d05da4ef28856546e71062e85161b620958604))
- **indiekit:** check for publication URL before starting server ([de60363](https://github.com/getindiekit/indiekit/commit/de6036316772e91fa486ad37b7ebe9d525f2c1ff))
- **indiekit:** import frontend localisations ([c5bc3df](https://github.com/getindiekit/indiekit/commit/c5bc3dfeb1934473484ab4c8197375c15edb4215))
- **indiekit:** localise auth token response ([1e5834a](https://github.com/getindiekit/indiekit/commit/1e5834ab783cc86eb740f65179e03bd0caf995f2))
- **indiekit:** localise invalid token error ([d211300](https://github.com/getindiekit/indiekit/commit/d2113007196f4214e0a9cede73b9bb1017579387))
- **indiekit:** remove check for publication URL in token verification ([98881b9](https://github.com/getindiekit/indiekit/commit/98881b92d7433855611b2ab90a74d4b14e1b87a5))
- **indiekit:** showing error uri in HTML response ([a3a73ff](https://github.com/getindiekit/indiekit/commit/a3a73ffdccb2f3cf6c95104eea468f7e3c1a2215))
- **indiekit:** use custom error handler ([49ab698](https://github.com/getindiekit/indiekit/commit/49ab6983d1c16c2efd1835e85f45c685fc0e8690))
- link notification text if error_uri given ([4506821](https://github.com/getindiekit/indiekit/commit/4506821ab3174a629e4470601ef5090b583feb14))

# [1.0.0-alpha.8](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.7...v1.0.0-alpha.8) (2022-06-17)

### Bug Fixes

- **endpoint-token:** gets params from query not body ([26a2aad](https://github.com/getindiekit/indiekit/commit/26a2aadc7580796836023bfd85a8becc73634746))

# [1.0.0-alpha.7](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.6...v1.0.0-alpha.7) (2022-06-17)

### Bug Fixes

- **indiekit:** send query not body to token endpoint ([787af79](https://github.com/getindiekit/indiekit/commit/787af7953fcb0e7243d4c3423fd1dfdf1699bdd0))

# [1.0.0-alpha.6](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.5...v1.0.0-alpha.6) (2022-06-14)

### Features

- **indiekit:** bundle endpoint-files plug-in ([e256c90](https://github.com/getindiekit/indiekit/commit/e256c90db3eac34440950c62a4a101a911859feb))
- **indiekit:** bundle endpoint-posts plug-in ([bf5a602](https://github.com/getindiekit/indiekit/commit/bf5a602eb9d7b582e14bb1c6574abf6a1d9fd854))

### Reverts

- Revert "refactor(indiekit): use json module import" ([44a27f8](https://github.com/getindiekit/indiekit/commit/44a27f8e02d301e85845fdf5c6f6416d272db045))

# [1.0.0-alpha.5](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.4...v1.0.0-alpha.5) (2022-06-08)

### Features

- dev mode ([b3c186b](https://github.com/getindiekit/indiekit/commit/b3c186b6456a581cb8187530100d730f56d7193c))
- **indiekit:** remove robots.txt ([650dd05](https://github.com/getindiekit/indiekit/commit/650dd056fa4602f0c43b665a861f353232631ccf))
- localise pagination component ([533022f](https://github.com/getindiekit/indiekit/commit/533022f8b21a8138366549faba4d8036c0f02283))

# [1.0.0-alpha.4](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.3...v1.0.0-alpha.4) (2022-05-26)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-alpha.3](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.2...v1.0.0-alpha.3) (2022-05-22)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-alpha.2](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.1...v1.0.0-alpha.2) (2022-05-22)

**Note:** Version bump only for package @indiekit/indiekit

# [1.0.0-alpha.1](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.0...v1.0.0-alpha.1) (2022-05-20)

### Bug Fixes

- **indiekit:** include missing plug-in dependencies ([a905b7d](https://github.com/getindiekit/indiekit/commit/a905b7dae960bff6559475f859b8d1ee4f41cc54))

# [1.0.0-alpha.0](https://github.com/getindiekit/indiekit/compare/v0.3.0...v1.0.0-alpha.0) (2022-05-20)

### Bug Fixes

- **indiekit:** correct post request to token endpoint ([5b02665](https://github.com/getindiekit/indiekit/commit/5b02665fe1ad38b1dfdc842b65fbbeddc722c354))
- **indiekit:** save session to app locals ([6e8171f](https://github.com/getindiekit/indiekit/commit/6e8171f2506e6f556bfee2993a3b8e2132d3332c))
- **indiekit:** simpler check for database ([3ebccac](https://github.com/getindiekit/indiekit/commit/3ebccac8a861d435c26f756471ff49b3ed95290c))
- use correct request format for authentication requests ([46836f8](https://github.com/getindiekit/indiekit/commit/46836f85f1c6372fb4b1b4eba5a440a7f07ef920))

### Features

- add and update plug-in icons ([56f5cf4](https://github.com/getindiekit/indiekit/commit/56f5cf46d741b96a0b3a4a3a2d47af419637fead))
- add Indonesian localisation from Zeky Chandra ([e5508f1](https://github.com/getindiekit/indiekit/commit/e5508f14bde8951b691e56490117552268c9c232))
- add Spanish translation from [@aciccarello](https://github.com/aciccarello) ([e556ada](https://github.com/getindiekit/indiekit/commit/e556ada815873d04b2147556c42198dcc1b3ccaa))
- don’t use default environment variable for MongoDB ([abc1e64](https://github.com/getindiekit/indiekit/commit/abc1e64d35c14db48ad520cbc7ed32bf8fc37b08))
- enable all plug-ins to include an assets path ([d1083ab](https://github.com/getindiekit/indiekit/commit/d1083ab55e60a607377d7e3f3ca70c269637f770))
- **endpoint-image:** add image resizing endpoint ([21da1d3](https://github.com/getindiekit/indiekit/commit/21da1d3f9d99cdbd5a89a48ecde30eaae2d369d7))
- **endpoint-token:** token endpoint ([e8fbb4c](https://github.com/getindiekit/indiekit/commit/e8fbb4cf4a25dc5c1658e28188202568e5d35e12))
- **frontend:** revert to using es modules ([976e82c](https://github.com/getindiekit/indiekit/commit/976e82cdebf680cb994d814b951d223781e2ca40))
- **indiekit:** add debug option to serve command ([7659970](https://github.com/getindiekit/indiekit/commit/7659970b56cdefebe8095df803490be5ed48a743))
- **indiekit:** ensure client_id includes path component ([fcd416c](https://github.com/getindiekit/indiekit/commit/fcd416c53c82ad5f5fa0c9abb406137878553700))
- **indiekit:** force https ([cc9ece0](https://github.com/getindiekit/indiekit/commit/cc9ece0379b3ba8680fbc7e9cd0b3be3511eb535))
- **indiekit:** increase rate limit ([bd9b9a4](https://github.com/getindiekit/indiekit/commit/bd9b9a44e61be59fd499fc0f66983cef788f5682))
- **indiekit:** refactor config loading and format. fixes [#402](https://github.com/getindiekit/indiekit/issues/402) ([65ff927](https://github.com/getindiekit/indiekit/commit/65ff9273062cdeccda35a20aa2b24cf812e93111))
- register defined view directories for plug-ins ([77eeed2](https://github.com/getindiekit/indiekit/commit/77eeed2543feec92fde112f23c2f26b1b456a572))
- update Dutch localisation ([8d20a58](https://github.com/getindiekit/indiekit/commit/8d20a586b83300a79a01b0f6e80d069992171293))
- update French localisation ([f784e71](https://github.com/getindiekit/indiekit/commit/f784e717a525f7ef8b65ba1eca1c33488d393110))
- update German localisation ([1e8a9e9](https://github.com/getindiekit/indiekit/commit/1e8a9e9efe0cc9348f5abeac7eaf8de39ad5a36d))
- update Portuguese localisation ([d730157](https://github.com/getindiekit/indiekit/commit/d730157c4869130594cd38def5366d82dd6e9177))

# [0.3.0](https://github.com/getindiekit/indiekit/compare/v0.2.0...v0.3.0) (2022-02-06)

### Bug Fixes

- improve appearance of post and syndication target icons ([0fe768e](https://github.com/getindiekit/indiekit/commit/0fe768ee0fd79421bb05ad3edae0c1931061abb0))
- **indiekit:** env vars as default values for options that accept secrets ([1af9707](https://github.com/getindiekit/indiekit/commit/1af97073109da9f07fe107125ca4af8686647422))
- **indiekit:** get application info from indiekit package.json ([439d845](https://github.com/getindiekit/indiekit/commit/439d845b466d4b6daff1aa9b38b03adcdb63525c))
- **indiekit:** handle timeout connecting to mongodb ([79e6206](https://github.com/getindiekit/indiekit/commit/79e6206b2574062ab249e004b066c2031f05f5b8))
- **indiekit:** remove prototype-polluting assignment ([45042f4](https://github.com/getindiekit/indiekit/commit/45042f4a94f7a77598a031690a00a138fb684570))
- make it easier to see and copy access token ([7f381b5](https://github.com/getindiekit/indiekit/commit/7f381b571e774b14f6a95a4b7fe8c27feab57a81))
- use package.json vars ([4005873](https://github.com/getindiekit/indiekit/commit/40058738a9b6a1a05b0354fe78f63e5184c362ba))

### Features

- add plug-in info ([f289df4](https://github.com/getindiekit/indiekit/commit/f289df4dec1851b1ea45233b9f24c9a0c58091ee))
- **indiekit:** rate limit some requests ([6a7d520](https://github.com/getindiekit/indiekit/commit/6a7d5203b22095855723f464dad8444be3bbc530))
- **indiekit:** split express app config from server ([b1f7364](https://github.com/getindiekit/indiekit/commit/b1f7364dd3a70d4906bc137ca5f41ecfa67a6128))
- **indiekit:** split express app config from server ([f388d6d](https://github.com/getindiekit/indiekit/commit/f388d6d23768e0ab065ec5633f86ee7272e25362))
- **indiekit:** use localazy localisation service ([004caa0](https://github.com/getindiekit/indiekit/commit/004caa044ea9c71835108c4347ec918ceefbb399))
- plug-ins no longer need to add locales ([e489594](https://github.com/getindiekit/indiekit/commit/e489594dd377ce793cbeac34fa12d20fd8f6301a))

# [0.2.0](https://github.com/getindiekit/indiekit/compare/v0.1.4...v0.2.0) (2021-12-19)

**Note:** Version bump only for package @indiekit/indiekit

## [0.1.4](https://github.com/getindiekit/indiekit/compare/v0.1.3...v0.1.4) (2021-08-01)

### Bug Fixes

- throw error if feature requires database. fixes [#358](https://github.com/getindiekit/indiekit/issues/358) ([9316eaa](https://github.com/getindiekit/indiekit/commit/9316eaa1c87903fc1df0c4bbb1b800ad2b043773))

## [0.1.3](https://github.com/getindiekit/indiekit/compare/v0.1.2...v0.1.3) (2021-06-14)

### Bug Fixes

- **indiekit:** override application url in config. fixes [#352](https://github.com/getindiekit/indiekit/issues/352) ([56affa5](https://github.com/getindiekit/indiekit/commit/56affa53849b94aafb51ecb065fff2da01a164a7))

## [0.1.2](https://github.com/getindiekit/indiekit/compare/v0.1.1...v0.1.2) (2021-05-30)

### Bug Fixes

- **indiekit:** incorrect this assignment in postTemplate function. fixes [#344](https://github.com/getindiekit/indiekit/issues/344) ([52812b8](https://github.com/getindiekit/indiekit/commit/52812b82d7bf8e522de900393e7275999d348965))

## [0.1.1](https://github.com/getindiekit/indiekit/compare/v0.1.0...v0.1.1) (2021-05-16)

### Bug Fixes

- media uploads failing. fixes [#343](https://github.com/getindiekit/indiekit/issues/343) ([3ad644d](https://github.com/getindiekit/indiekit/commit/3ad644d790345abe14335715666f2cb44403318b))

# [0.1.0](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.23...v0.1.0) (2021-03-15)

**Note:** Version bump only for package @indiekit/indiekit

# [0.1.0-alpha.23](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.22...v0.1.0-alpha.23) (2021-02-19)

### Bug Fixes

- disable watch for nunjucks templates to stop chokidar dependency errors ([b29e9e2](https://github.com/getindiekit/indiekit/commit/b29e9e2e6ed949ab4659bf631ff6b5577232504a))

# [0.1.0-alpha.22](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.21...v0.1.0-alpha.22) (2021-02-19)

### Features

- **indiekit:** localise 404 page ([09ac3ac](https://github.com/getindiekit/indiekit/commit/09ac3ac03a2364c13bf26405a8926e2e5dafd68e))

# [0.1.0-alpha.21](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.20...v0.1.0-alpha.21) (2021-02-01)

### Bug Fixes

- **indiekit:** add default for publication.jf2Feed ([2d667a1](https://github.com/getindiekit/indiekit/commit/2d667a15e07402edb2d8eb4adefca95245044f44))
- **indiekit:** always return responses in auth flow ([069eac4](https://github.com/getindiekit/indiekit/commit/069eac4e6daa229dd4de2baf9b3227d68401e741))
- **indiekit:** remove extraenous form input ([4620f5d](https://github.com/getindiekit/indiekit/commit/4620f5db7f9520d615165412b93a0fece22238b7))

### Features

- **indiekit:** remove media endpoint resolution ([3025aa7](https://github.com/getindiekit/indiekit/commit/3025aa747f04837a9ecff1326230b3e044f12242))
- remove syncing website post data using a JF2 Feed ([6f39349](https://github.com/getindiekit/indiekit/commit/6f39349a98aaf4cc664f66f9b3bdec0c928dcfc1))
- **indiekit:** prevent pages from being crawled or indexed ([53bc449](https://github.com/getindiekit/indiekit/commit/53bc449ecb49e383262ba1d16c3b484b1e0e69d1))

# [0.1.0-alpha.20](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.19...v0.1.0-alpha.20) (2021-01-07)

### Bug Fixes

- show 404 page if item not found in database ([f737d0a](https://github.com/getindiekit/indiekit/commit/f737d0af58970f8426711e773eb4360e8e4595a3))
- **endpoint-micropub:** fix content display error ([1d33c94](https://github.com/getindiekit/indiekit/commit/1d33c94bff923127b47ed34e3e0d8d30055abc94))

# [0.1.0-alpha.19](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.18...v0.1.0-alpha.19) (2021-01-03)

**Note:** Version bump only for package @indiekit/indiekit

# [0.1.0-alpha.18](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.17...v0.1.0-alpha.18) (2021-01-01)

**Note:** Version bump only for package @indiekit/indiekit

# [0.1.0-alpha.17](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.16...v0.1.0-alpha.17) (2021-01-01)

**Note:** Version bump only for package @indiekit/indiekit

# [0.1.0-alpha.16](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.15...v0.1.0-alpha.16) (2020-12-31)

**Note:** Version bump only for package @indiekit/indiekit

# [0.1.0-alpha.15](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.14...v0.1.0-alpha.15) (2020-12-28)

**Note:** Version bump only for package @indiekit/indiekit

# [0.1.0-alpha.14](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.13...v0.1.0-alpha.14) (2020-11-16)

### Bug Fixes

- **indiekit:** only show access token in status if session token present ([f97fa0b](https://github.com/getindiekit/indiekit/commit/f97fa0b56a3ed3376c981228898a045c798d567d))
- **indiekit:** validate redirect given to auth callback ([32af0c0](https://github.com/getindiekit/indiekit/commit/32af0c0d462596ef50f817d9b5a60421f50e2597))

### Features

- allow syndicators to supply assets ([fdf8b87](https://github.com/getindiekit/indiekit/commit/fdf8b87bb0b5a4331ced265d3258d53401791c98))

# [0.1.0-alpha.13](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.12...v0.1.0-alpha.13) (2020-10-29)

**Note:** Version bump only for package @indiekit/indiekit

# [0.1.0-alpha.12](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.10...v0.1.0-alpha.12) (2020-10-29)

### Bug Fixes

- **indiekit:** merge values when adding a locale ([767c6dd](https://github.com/getindiekit/indiekit/commit/767c6dda4f253e474832d8147d04dbd486fe90c8))

### Features

- authenticate syndication requests via token query ([b3d4f0c](https://github.com/getindiekit/indiekit/commit/b3d4f0cd0496e5edff9958a3e0166d840830d547))
- **endpoint-syndicate:** endpoint for triggering syndication ([4cf89fa](https://github.com/getindiekit/indiekit/commit/4cf89faaac402390b234d16778f429b2ef36ed5f))
- **indiekit:** add theme to status page with german localisation ([becfe34](https://github.com/getindiekit/indiekit/commit/becfe344cc8e1b6410b9cd95822520f70ec3ec23))
- **syndicator-internet-archive:** syndicate to internet archive. fixes [#35](https://github.com/getindiekit/indiekit/issues/35) ([818eabd](https://github.com/getindiekit/indiekit/commit/818eabd24353dfc301b6a227d0f330c5d22c0c01))
- french translation ([ccb0eea](https://github.com/getindiekit/indiekit/commit/ccb0eea1a19c9051d3d400be107920838ef5d8fc))

# [0.1.0-alpha.11](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.10...v0.1.0-alpha.11) (2020-10-12)

### Bug Fixes

- **indiekit:** merge values when adding a locale ([767c6dd](https://github.com/getindiekit/indiekit/commit/767c6dda4f253e474832d8147d04dbd486fe90c8))

### Features

- french translation ([ccb0eea](https://github.com/getindiekit/indiekit/commit/ccb0eea1a19c9051d3d400be107920838ef5d8fc))
- **indiekit:** add theme to status page with german localisation ([becfe34](https://github.com/getindiekit/indiekit/commit/becfe344cc8e1b6410b9cd95822520f70ec3ec23))

# [0.1.0-alpha.10](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.9...v0.1.0-alpha.10) (2020-10-03)

### Bug Fixes

- german translations ([#293](https://github.com/getindiekit/indiekit/issues/293)) ([3dfdf76](https://github.com/getindiekit/indiekit/commit/3dfdf766e77bdd62cb282668f82e1f9f6252e0f8))

### Features

- configurable colour scheme ([7be2ba8](https://github.com/getindiekit/indiekit/commit/7be2ba8d103cc63469c98b242ebda029f78b723a))

# [0.1.0-alpha.9](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.8...v0.1.0-alpha.9) (2020-09-28)

**Note:** Version bump only for package @indiekit/indiekit

# [0.1.0-alpha.8](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.7...v0.1.0-alpha.8) (2020-09-20)

### Bug Fixes

- make error summary title localisable ([aea81a4](https://github.com/getindiekit/indiekit/commit/aea81a47b658cdf42a3ad409ca2e2548925e2ee5))
- **indiekit:** add missing translation string for session.logout ([ddd1776](https://github.com/getindiekit/indiekit/commit/ddd1776eae4ef0f65541b236a5265c5fe164b19a))
- **indiekit:** prevent log in with other URLs. fixes [#283](https://github.com/getindiekit/indiekit/issues/283) ([9c151b7](https://github.com/getindiekit/indiekit/commit/9c151b79680a2b836ac2fc3d79c28770b54269b6))
- application name shown on status page ([7a83028](https://github.com/getindiekit/indiekit/commit/7a830288232024205585c7668dda95fd2ad18fef))
- locale used and shown on status page ([30ba27d](https://github.com/getindiekit/indiekit/commit/30ba27d8cb215e703078b1fe90600962d4ffbcd5))

### Features

- **indiekit:** add translation string for optional value ([568be40](https://github.com/getindiekit/indiekit/commit/568be404200a65d00f3bb82160178cc68cf8f70c))

# [0.1.0-alpha.7](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.6...v0.1.0-alpha.7) (2020-09-19)

### Bug Fixes

- list missing files in package.json ([fa48e0b](https://github.com/getindiekit/indiekit/commit/fa48e0be7473cd0da7a4af395b664355c73bdf02))

# [0.1.0-alpha.6](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.4...v0.1.0-alpha.6) (2020-09-18)

### Bug Fixes

- authenticate access to status page ([eb42847](https://github.com/getindiekit/indiekit/commit/eb42847b2a7a2eca2ee74b05ef4855c89730149f))
- inherit application.locale within default config ([d881ff8](https://github.com/getindiekit/indiekit/commit/d881ff8b3bcca9e00def1d6b15ffbbfcc33b1985))
- only query previously published items if saving is enabled ([902d452](https://github.com/getindiekit/indiekit/commit/902d452974cef06585b417409945d398a79b4456))
- update logging ([a52b4f4](https://github.com/getindiekit/indiekit/commit/a52b4f4c7a7dba15634138d1395c06add4ef7a76))

### Features

- add mongodbUrl to application config ([fa418c7](https://github.com/getindiekit/indiekit/commit/fa418c7b4f4dd04f6e2c75e9e61c359038b1eeea))
- add preset and store directly to publication ([93a6677](https://github.com/getindiekit/indiekit/commit/93a667720fe5d68e0c728bc3d1b0026f91f50c66))
- customise commit message format. fixes [#63](https://github.com/getindiekit/indiekit/issues/63) ([b2e43a5](https://github.com/getindiekit/indiekit/commit/b2e43a58f3810f24756ebc62d2b9c54c6445ad03))
- internationalisation ([e1eeb71](https://github.com/getindiekit/indiekit/commit/e1eeb7198bcc271a07538fc2a2396c8768d76590))
- move slug separator to publication settings ([baa4219](https://github.com/getindiekit/indiekit/commit/baa42197b3953ba62d44a90b4051392d1716b2e4))
- redirect signed out users to sign in page. fixes [#281](https://github.com/getindiekit/indiekit/issues/281) ([7750c32](https://github.com/getindiekit/indiekit/commit/7750c320793953f8831d92d795d7a61803563971))
- reinstate time zone support. fixes [#280](https://github.com/getindiekit/indiekit/issues/280) ([21bf932](https://github.com/getindiekit/indiekit/commit/21bf932bebff72e214320d4d84ef4fcb3328927b))
- remove hosted documentation ([18edd86](https://github.com/getindiekit/indiekit/commit/18edd865f12fc146b8767772002d8e0b7cba20ba))
- simplify publication config ([7ef1e45](https://github.com/getindiekit/indiekit/commit/7ef1e45f4a1d99eaaa50bdc5caaf9a70f6012fd2))
- use uuids for secrets ([48d6aa7](https://github.com/getindiekit/indiekit/commit/48d6aa7b42755ecd9efbc3aca2e4a088da91c99d))

# [0.1.0-alpha.5](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.4...v0.1.0-alpha.5) (2020-09-06)

### Bug Fixes

- only query previously published items if saving is enabled ([47156e3](https://github.com/getindiekit/indiekit/commit/47156e3fae63a0d734509d69d0c4e4e7a62e134a))
- update logging ([a52b4f4](https://github.com/getindiekit/indiekit/commit/a52b4f4c7a7dba15634138d1395c06add4ef7a76))

### Features

- **indiekit:** use uuids for secrets ([0cd6675](https://github.com/getindiekit/indiekit/commit/0cd66754f3ff4d16d0827993dc4c36ea15ec5f0f))
