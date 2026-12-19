# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [1.0.0-beta.32](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.31...v1.0.0-beta.32) (2026-12-19)

### Bug Fixes

* **endpoint-posts:** add fieldset class to post search ([553e948](https://github.com/getindiekit/indiekit/commit/553e948b6cc4d5c72ad7486da72bbedb176e216f))
* **endpoint-posts:** only show publication channels if configured ([e6d2604](https://github.com/getindiekit/indiekit/commit/e6d2604b62693d163f40bcb7fd1080da9c6b9ef6))
* **endpoint-posts:** use length filter instead of length method ([7dc312a](https://github.com/getindiekit/indiekit/commit/7dc312a271fdc36705376b94868922221f430eba))
* **indiekit:** fall back to English for an untranslated key ([0c42baf](https://github.com/getindiekit/indiekit/commit/0c42baff02fed0700f11c05eb1dc94f6a99276d0))

### Features

* **endpoint-posts:** add localisations for search filter ([5b1188f](https://github.com/getindiekit/indiekit/commit/5b1188f014e28ea8e8c0f7df4323bb95e2953a7d))
* **endpoint-posts:** filter posts by several post types ([16a536d](https://github.com/getindiekit/indiekit/commit/16a536dee3af40bcc95c41bb657d73743d5104f9))
* **endpoint-posts:** filter posts with post type links ([2d2ed19](https://github.com/getindiekit/indiekit/commit/2d2ed19359c6c5b4ff8c76ef0773b3ffe946cd0b))
* **endpoint-posts:** filter the list of posts by post type and text ([b718a66](https://github.com/getindiekit/indiekit/commit/b718a66b2a749e05521c6b0296110fbce318eb75)), closes [#843](https://github.com/getindiekit/indiekit/issues/843)
* **endpoint-posts:** head the list of posts with what it shows ([974a07b](https://github.com/getindiekit/indiekit/commit/974a07b378037b70fd912a156e779add7c488540))
* **endpoint-posts:** say which search found nothing ([162c67d](https://github.com/getindiekit/indiekit/commit/162c67d69dd85824f9f590b5a59c701978ff85ed))
* **frontend:** lay checkboxes out inline ([7bf57e6](https://github.com/getindiekit/indiekit/commit/7bf57e6cc0e3e443b0d11cf4889ca70790c77f8b))

# [1.0.0-beta.31](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.30...v1.0.0-beta.31) (2026-10-11)

**Note:** Version bump only for package @indiekit/endpoint-posts

# [1.0.0-beta.30](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.29...v1.0.0-beta.30) (2026-10-11)

### Bug Fixes

* **endpoint-micropub:** keep uid when deleting a post ([737cb1b](https://github.com/getindiekit/indiekit/commit/737cb1b6402545f3ddafc9143509f79947f2126c))
* **endpoint-posts:** handle non-Error value for syndication target ([5d54559](https://github.com/getindiekit/indiekit/commit/5d54559f7a8815a3527a49c868bc296ddbc13e1b))
* **endpoint-posts:** look up posts by uid so older posts don't 404 ([becdf26](https://github.com/getindiekit/indiekit/commit/becdf2665ca8adca03564d2ad53724796725e4fa)), closes [#924](https://github.com/getindiekit/indiekit/issues/924)
* only use a status code from an Indiekit error ([1dfa574](https://github.com/getindiekit/indiekit/commit/1dfa574bc8b3d38779b165d1a2a7ece868ff13f0))
* report an invalid syndicator URL instead of throwing ([f553c34](https://github.com/getindiekit/indiekit/commit/f553c34d30ec51ef89f9fd6127bdf1f8f55e2d6e)), closes [#930](https://github.com/getindiekit/indiekit/issues/930)

### Features

* **endpoint-posts:** pre-fill the create form from url and name query parameters ([2f89cd1](https://github.com/getindiekit/indiekit/commit/2f89cd1492890b2caff07b1ef578b55c0d30d1d6))

# [1.0.0-beta.29](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.28...v1.0.0-beta.29) (2026-08-16)

### Bug Fixes

* **endpoint-posts:** use correct template variable for syndicate form source_url ([afea6f0](https://github.com/getindiekit/indiekit/commit/afea6f05d05aa64f30682df1d69a449f246a90be))

# [1.0.0-beta.28](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.27...v1.0.0-beta.28) (2026-07-04)

**Note:** Version bump only for package @indiekit/endpoint-posts

# [1.0.0-beta.27](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.26...v1.0.0-beta.27) (2026-03-07)

**Note:** Version bump only for package @indiekit/endpoint-posts

# [1.0.0-beta.25](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.24...v1.0.0-beta.25) (2025-12-24)

### Features

* add Brazilian Portuguese localisation from Bruno Pulis ([bd86503](https://github.com/getindiekit/indiekit/commit/bd86503da1970b7276b277c077cb2e2161f4e5c8))

# [1.0.0-beta.24](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.23...v1.0.0-beta.24) (2025-07-11)

**Note:** Version bump only for package @indiekit/endpoint-posts

# [1.0.0-beta.23](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.22...v1.0.0-beta.23) (2025-07-06)

**Note:** Version bump only for package @indiekit/endpoint-posts

# [1.0.0-beta.21](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.20...v1.0.0-beta.21) (2025-04-13)

### Features

* add Italian localisation ([8204b7d](https://github.com/getindiekit/indiekit/commit/8204b7dca75ed747d0851fa9c283057c51da5186))

# [1.0.0-beta.20](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.19...v1.0.0-beta.20) (2025-03-29)

### Bug Fixes

* request.body can return undefined with express 5 ([c11e926](https://github.com/getindiekit/indiekit/commit/c11e92654e0fe34321329fc379c1df258267351f))

### Features

* **endpoint-posts:** channels ([7516856](https://github.com/getindiekit/indiekit/commit/7516856c99de1d8fe05ec1168401141cd47f5a95))
* **endpoint-posts:** excerpt post description in controller ([032d32b](https://github.com/getindiekit/indiekit/commit/032d32b8d31f6546a37127b671e2cdf3001db6de))
* **endpoint-posts:** featured field ([a1c84f6](https://github.com/getindiekit/indiekit/commit/a1c84f69f73fc1568facdc5d0a868113a160c72b))
* **endpoint-posts:** hide widget if no micropub endpoint ([5a16792](https://github.com/getindiekit/indiekit/commit/5a16792d785ed0aa767e9357faf4605ec510996d))
* **frontend:** allow additional links in card body ([10101d4](https://github.com/getindiekit/indiekit/commit/10101d4816a931d2ad9499862a6488456154c84c))

# [1.0.0-beta.19](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.18...v1.0.0-beta.19) (2024-10-08)

**Note:** Version bump only for package @indiekit/endpoint-posts

# [1.0.0-beta.18](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.17...v1.0.0-beta.18) (2024-08-25)

**Note:** Version bump only for package @indiekit/endpoint-posts

# [1.0.0-beta.17](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.16...v1.0.0-beta.17) (2024-05-11)

**Note:** Version bump only for package @indiekit/endpoint-posts

# [1.0.0-beta.16](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.15...v1.0.0-beta.16) (2024-04-19)

**Note:** Version bump only for package @indiekit/endpoint-posts

# [1.0.0-beta.15](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.14...v1.0.0-beta.15) (2024-04-19)

### Bug Fixes

* **endpoint-posts:** add media endpoint to markdown editors ([84db24f](https://github.com/getindiekit/indiekit/commit/84db24fb4f647a49627a31b30a7188f06f71cdb5))
* **endpoint-posts:** remove image value from post form data ([2139877](https://github.com/getindiekit/indiekit/commit/2139877b4710d3c31c2dcdf6a45396a41d750227))

### Features

* add Hindi localisation from Sesa Malinda ([3fb8e5c](https://github.com/getindiekit/indiekit/commit/3fb8e5c619ae73a4820e3a61b320472e70e403d7))
* **endpoint-posts:** keep radio options when editing published date ([b2bce8d](https://github.com/getindiekit/indiekit/commit/b2bce8d0b428e36ea4a103165c8e2d4d73845a34))
* **endpoint-posts:** update formatting for published date ([a48a039](https://github.com/getindiekit/indiekit/commit/a48a039abedb32cde1a7485601d04aa86362812c))
* pass timeZone to date format filter ([4a7a08b](https://github.com/getindiekit/indiekit/commit/4a7a08bb61e4afd871d201d991b5a3684b528df9))

# [1.0.0-beta.14](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.13...v1.0.0-beta.14) (2024-04-16)

### Features

* **endpoint-posts:** always hide advanced options when creating new post ([8a0e42c](https://github.com/getindiekit/indiekit/commit/8a0e42ca627a413b8ddc868d430d66885ec8843f))
* **endpoint-posts:** remove editor height attributes ([860c8ef](https://github.com/getindiekit/indiekit/commit/860c8efefb526698a867794f013e499a5d616f44))
* **endpoint-posts:** sanitize tag input ([50a3497](https://github.com/getindiekit/indiekit/commit/50a34977a7c821d8c8198684874d42020a037c70))
* **endpoint-posts:** shortcut icon ([4969d37](https://github.com/getindiekit/indiekit/commit/4969d37d094c6c3834bf604626dd731455f38d45))

# [1.0.0-beta.13](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.12...v1.0.0-beta.13) (2024-04-10)

### Bug Fixes

* **endpoint-posts:** resolve item photo ([605a8d0](https://github.com/getindiekit/indiekit/commit/605a8d06cbd72c6eb13ccd5a68286405947a796d))

# [1.0.0-beta.12](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.11...v1.0.0-beta.12) (2024-04-09)

**Note:** Version bump only for package @indiekit/endpoint-posts

# [1.0.0-beta.10](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.9...v1.0.0-beta.10) (2024-04-08)

### Bug Fixes

* **endpoint-posts:** get saved slug property ([cd52726](https://github.com/getindiekit/indiekit/commit/cd5272602626ba2ffffbeddf5e02a35b077a234c))
* **endpoint-posts:** hide image upload toolbar button for photo post type ([b05e52e](https://github.com/getindiekit/indiekit/commit/b05e52e29f8c0196a17b63f72f2cc0bc348ffeec))

### Features

* **endpoint-posts:** add web app shortcut ([324213e](https://github.com/getindiekit/indiekit/commit/324213e3d9f47b76ffbcd65fcba2984fba77f879))
* **endpoint-posts:** show syndication target error ([f6f4559](https://github.com/getindiekit/indiekit/commit/f6f4559e207ec9784cfabd525d45c5374598d895))
* **endpoint-posts:** use markdown editor for content and summary fields ([c480a9f](https://github.com/getindiekit/indiekit/commit/c480a9f6739115b8845dc9ac37cee2f7d3d4a93c))
* **frontend:** support common markdown extensions ([3cf0b90](https://github.com/getindiekit/indiekit/commit/3cf0b90d78dff0a1c06f9d3f44d0f9357fcbef22))

# [1.0.0-beta.8](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.7...v1.0.0-beta.8) (2024-03-03)

### Bug Fixes

* **endpoint-posts:** add width class to published date input ([fc21a27](https://github.com/getindiekit/indiekit/commit/fc21a27776ae2e13a94b870c069ce3ea8af2b2a6))
* **endpoint-posts:** check all day if event date has no time ([9c6c4b1](https://github.com/getindiekit/indiekit/commit/9c6c4b1857293446d2c676b62a61065944768d14))
* **endpoint-posts:** don’t return useless location property ([0778519](https://github.com/getindiekit/indiekit/commit/0778519ae5d6055a7bc4379e997938924810c2ab))
* **endpoint-posts:** index value in media post fields ([cc6dc9a](https://github.com/getindiekit/indiekit/commit/cc6dc9a0c29026a2d0b9b4ca059a20958688aa20))
* **endpoint-posts:** inline radios ([a2da82c](https://github.com/getindiekit/indiekit/commit/a2da82c0cf5d86871a062bf69c93211612746678))
* **endpoint-posts:** reading/editing geographic coordinates ([f28325a](https://github.com/getindiekit/indiekit/commit/f28325af685d2917c82acdd546dca486adcd2543))
* **endpoint-posts:** use option to enable inline radios ([dbcef51](https://github.com/getindiekit/indiekit/commit/dbcef517bc8ca8f175095560c4cfce3f6263758e))
* provide add another list in caller ([5f8f33e](https://github.com/getindiekit/indiekit/commit/5f8f33ed1b62e5817aa02a29de1d052d5b2b1fc5))
* show localised date in cards ([f03f608](https://github.com/getindiekit/indiekit/commit/f03f60850731cd36990ac4705222a827e81a5522))

### Features

* add swedish localisation from [@carlrafting](https://github.com/carlrafting) ([37f2124](https://github.com/getindiekit/indiekit/commit/37f2124dabbf6272ebb94a90f17c7758a9962a37))
* **endpoint-posts:** close post properties ([1941232](https://github.com/getindiekit/indiekit/commit/19412327d493b388cd1fba4ccce37c702e2212be))
* **endpoint-posts:** delete non-mf2 post values ([5a6cc36](https://github.com/getindiekit/indiekit/commit/5a6cc36b6f736306548262c322a4b54c629e0a1b))
* **endpoint-posts:** display all property values for a post ([07e9a94](https://github.com/getindiekit/indiekit/commit/07e9a94c745e8a174cf335831e3e0d5e47639ff1))
* **endpoint-posts:** event post fields ([0deba98](https://github.com/getindiekit/indiekit/commit/0deba98fe5ccaffd64b4036df0842d51ba5b8b36))
* **endpoint-posts:** make visibility optional ([6ddb244](https://github.com/getindiekit/indiekit/commit/6ddb244122569863fd049342f576772f6fdc1cb5))
* **endpoint-posts:** new form validation ([9d9703d](https://github.com/getindiekit/indiekit/commit/9d9703da62516b922fb1361141c3ba4423211f3f))
* **endpoint-posts:** only show fields for supported properties ([650791b](https://github.com/getindiekit/indiekit/commit/650791bfc45a048926b800d2dd59a13b64ff46a7))
* **endpoint-posts:** sanitise submitted post values ([ebb0f95](https://github.com/getindiekit/indiekit/commit/ebb0f95033c33c641e42af233554289f4652f69b))
* **endpoint-posts:** show character and word count on content field ([ba769f9](https://github.com/getindiekit/indiekit/commit/ba769f9986df77316626b057402189af67fe10c0))
* **endpoint-posts:** use validation schema from post type config ([aa348c8](https://github.com/getindiekit/indiekit/commit/aa348c8d46bbeeaae56ff3e54daa014aea0404fe))
* **frontend:** split offset and group fieldset modifiers ([435ea84](https://github.com/getindiekit/indiekit/commit/435ea84c979a5d89a9abb5d32b5f98236a9e40e5))
* move post type validation into plug-ins via api method ([7e396bf](https://github.com/getindiekit/indiekit/commit/7e396bf961c60f122062e8f92fbf2440c05bd1bd))
* move post types into plug-ins ([841bce1](https://github.com/getindiekit/indiekit/commit/841bce15406c79edac3377c9632c6c3cc86a7d7d))
* remove need for plugins to provide id value ([a866ec0](https://github.com/getindiekit/indiekit/commit/a866ec053db79d368cfa9cee197521723e39a59b))
* remove need for plugins to provide meta value ([833893e](https://github.com/getindiekit/indiekit/commit/833893e0fd45747abbd44695182d889de190830c))

# [1.0.0-beta.7](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.6...v1.0.0-beta.7) (2023-11-07)

### Bug Fixes

* **endpoint-posts:** show content text when editing post ([7605b86](https://github.com/getindiekit/indiekit/commit/7605b869f9cd695e53792b0cab1f3bd8f9ef20ca))

# [1.0.0-beta.6](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.5...v1.0.0-beta.6) (2023-11-06)

### Bug Fixes

* add missing indonesian translations ([ed3a9ce](https://github.com/getindiekit/indiekit/commit/ed3a9ce4ed4a30655e64169062faf06ecfe78819))
* **endpoint-posts:** return content if validation error ([fbfdc2d](https://github.com/getindiekit/indiekit/commit/fbfdc2d5e9751d15c95c80ee07241f8895e25a24))

### Features

* add Latin American Spanish localisation from Claudia Botero ([8898656](https://github.com/getindiekit/indiekit/commit/8898656ab4b90c25321b6cd4aa3354eb76babc26))
* **endpoint-micropub:** add uid to post properties ([15551cc](https://github.com/getindiekit/indiekit/commit/15551ccead1423123bd11115393790702085216e))
* **endpoint-posts:** accept micropub response with no content ([a20b395](https://github.com/getindiekit/indiekit/commit/a20b395a0a6d2ec64526a73b1c8f918c906e210b))
* **endpoint-posts:** basic audio post support ([6a01836](https://github.com/getindiekit/indiekit/commit/6a0183667a9401d811534f1c40503b2127b86177))
* **endpoint-posts:** basic photo post support ([e0cc7d2](https://github.com/getindiekit/indiekit/commit/e0cc7d24533367bb018e07ffcb2b7be2e2ca223b))
* **endpoint-posts:** basic video post support ([3096e7a](https://github.com/getindiekit/indiekit/commit/3096e7a38d81420c60a1991a7eee6ddfa277482e))
* **endpoint-posts:** change order of advanced options ([97d5811](https://github.com/getindiekit/indiekit/commit/97d58111f22cdfb57fd51a5757d682a7a44726c3))
* **endpoint-posts:** editable publication date ([c362219](https://github.com/getindiekit/indiekit/commit/c362219835c2d6c500cad3bcedeb5f330db407b9))
* **endpoint-posts:** locales for basic media post support ([2d5f7e0](https://github.com/getindiekit/indiekit/commit/2d5f7e03c449b9012718413aab421fa87458bf4e))
* **endpoint-posts:** query posts using uid ([32be7f4](https://github.com/getindiekit/indiekit/commit/32be7f472b2e8dca26c3233cb84de87a03137807))
* **endpoint-posts:** use add another component ([a12b052](https://github.com/getindiekit/indiekit/commit/a12b0528e861342247b49bb77eafca56fd95b38e))
* **endpoint-posts:** validate media arrays, allow for file paths ([25d14a7](https://github.com/getindiekit/indiekit/commit/25d14a700a383e6a8eed03e8184d87587ec01bcb))
* require node.js v20 ([4785170](https://github.com/getindiekit/indiekit/commit/47851702ebbc1372c468cedfecbc05e1111605ff))
* use url input type with placeholder ([e958fa3](https://github.com/getindiekit/indiekit/commit/e958fa3a067ac6a1d61130102075d671f7f0c646))

# [1.0.0-beta.5](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.4...v1.0.0-beta.5) (2023-08-04)

### Bug Fixes

* **endpoint-posts:** correct back link from edit form ([9d357c3](https://github.com/getindiekit/indiekit/commit/9d357c3d079ca67895cec5206854e4ed41d377d6))
* **endpoint-posts:** missing category input label ([4e383f2](https://github.com/getindiekit/indiekit/commit/4e383f2f0b35600cdee021c5e88dada093e5af3e))
* **endpoint-posts:** uppercase rsvp in form title ([3407ba3](https://github.com/getindiekit/indiekit/commit/3407ba348a9440efaed700f29beeb4aa56ab4eaf))
* **endpoint-posts:** use accessible categories input ([b9b25d3](https://github.com/getindiekit/indiekit/commit/b9b25d33dc488e89a8e9974f1b094e691b4d7318))

### Features

* **endpoint-posts:** add back link to new post form ([bb148bc](https://github.com/getindiekit/indiekit/commit/bb148bc8ace3682adc6476592be6ff2a502f9764))
* **endpoint-posts:** add hint text for slug field ([2ccd4ed](https://github.com/getindiekit/indiekit/commit/2ccd4edeba13f6c09aa64018edf7400db8b92ace))
* **endpoint-posts:** editable url slug ([1ad70ed](https://github.com/getindiekit/indiekit/commit/1ad70ed026a55aa5d26ad367296cebce6a26e5d3))
* **endpoint-posts:** new post type ([2f93ad7](https://github.com/getindiekit/indiekit/commit/2f93ad76568c2d84c7684d4ec0d283b32f483e5e))
* **endpoint-posts:** only show slug field for new posts ([86e1d90](https://github.com/getindiekit/indiekit/commit/86e1d9034792f593de84d6ab15772e80421a1c4f))
* **endpoint-posts:** remove back link ([8869296](https://github.com/getindiekit/indiekit/commit/886929678ecbac808ccdff431f8adabce8104a28))
* **endpoint-posts:** update french locale ([994627f](https://github.com/getindiekit/indiekit/commit/994627f885060f4d01f26fd47011e4c8a6d3d744))
* update french localisation strings ([b649a77](https://github.com/getindiekit/indiekit/commit/b649a77809af34072776af3b89fa4a0d1190e098))

# [1.0.0-beta.4](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.3...v1.0.0-beta.4) (2023-07-02)

### Bug Fixes

* **endpoint-posts:** default checkTargets to false ([79e6d8c](https://github.com/getindiekit/indiekit/commit/79e6d8c2e21004b7f47a752568bf137fdb48d400))
* **endpoint-posts:** only show label if syndication targets. fixes [#602](https://github.com/getindiekit/indiekit/issues/602) ([763841d](https://github.com/getindiekit/indiekit/commit/763841dc7f292d6e81f7b4afd609b2ee411377c4))

### Features

* **endpoint-posts:** use cursor-based pagination ([e6dbab7](https://github.com/getindiekit/indiekit/commit/e6dbab7ef3bc14bd45909175ca058088d9f559b6))
* show stack in frontend error messages ([28f6d3f](https://github.com/getindiekit/indiekit/commit/28f6d3fc976cd15413ed079015da4e2ddb9b6365))

# [1.0.0-beta.3](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.2...v1.0.0-beta.3) (2023-05-19)

### Features

* add simplified chinese ([70cbb8b](https://github.com/getindiekit/indiekit/commit/70cbb8b773e59f4fa8c8eed47486a5ebaf2dbcf9))

# [1.0.0-beta.2](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.1...v1.0.0-beta.2) (2023-01-12)

### Bug Fixes

* **endpoint-posts:** absolute hrefs for action links ([8274ed4](https://github.com/getindiekit/indiekit/commit/8274ed451387199b21a032f8cbeda19ee0477dcb))
* update syndication endpoint params. fixes [#567](https://github.com/getindiekit/indiekit/issues/567) ([f7fc748](https://github.com/getindiekit/indiekit/commit/f7fc748f09f5f6e8135828f238f25b8ab2e07ac5))

### Features

* **endpoint-syndicate:** support multiple methods of supplying a token ([f0aab70](https://github.com/getindiekit/indiekit/commit/f0aab701b70d51ac758c37d6349eec1e7724a520))

# [1.0.0-beta.1](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.0...v1.0.0-beta.1) (2022-12-28)

### Bug Fixes

- don’t indent textarea components. fixes [#560](https://github.com/getindiekit/indiekit/issues/560) ([b667a2f](https://github.com/getindiekit/indiekit/commit/b667a2f9e788063f138ec0ec8bb02b15099dccf2))
- **endpoint-posts:** simplify radio/checkbox selection ([3b0ad05](https://github.com/getindiekit/indiekit/commit/3b0ad052d6b99d291343adf54e06ac9fae3ad40c))

### Features

- **endpoint-posts:** automatically toggle advanced options ([6b9641e](https://github.com/getindiekit/indiekit/commit/6b9641e901c2d7509906b7a0b080a56064435b2e))
- **endpoint-posts:** change order of badges ([9abffb7](https://github.com/getindiekit/indiekit/commit/9abffb765a177e8f69b0e76d759da6f029e3aa83))
- **endpoint-posts:** don’t allow editing of slug ([9806696](https://github.com/getindiekit/indiekit/commit/9806696fa554a81d066da1d392d6dfd75b0e9371))
- **endpoint-posts:** location coordinates field ([b9da438](https://github.com/getindiekit/indiekit/commit/b9da438846d3c9fb69988cd2a973c34dcdebfa9c))
- **endpoint-posts:** narrower input for slug ([0a5a78d](https://github.com/getindiekit/indiekit/commit/0a5a78d7dcd2976fd13f1823805e7d94ddbff0d8))
- improved french translation ([33d25cc](https://github.com/getindiekit/indiekit/commit/33d25ccd243917caa2069b56a9234b53ac3b555d))
- improved french translation ([aa12036](https://github.com/getindiekit/indiekit/commit/aa12036cff7c04b47396525c5b08ba29df005eb2))

# [1.0.0-beta.0](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.18...v1.0.0-beta.0) (2022-12-17)

### Bug Fixes

- **endpoint-posts:** post content prose ([5dc3ff2](https://github.com/getindiekit/indiekit/commit/5dc3ff21e45edefc75315d04124b2df12ec66b5e))
- **endpoint-posts:** show media within post prose ([83b52a5](https://github.com/getindiekit/indiekit/commit/83b52a54be32fb57d2b80763daf3e98b621af40b))
- **endpoint-posts:** show photo in post card ([0342daa](https://github.com/getindiekit/indiekit/commit/0342daafe47335af3357e8cf88b80c44181a168a))

### Features

- **endpoint-posts:** add plug-in icon ([faacd00](https://github.com/getindiekit/indiekit/commit/faacd004784bfbe52766c6018d522f71095feb31))
- **endpoint-posts:** article summary ([7dfa215](https://github.com/getindiekit/indiekit/commit/7dfa2154a696741a3c06d76553a42844aecd248e))
- **endpoint-posts:** only show supported post types ([9e0be58](https://github.com/getindiekit/indiekit/commit/9e0be5843de1be2a1444eac5fff0e1ff8367b42c))
- **endpoint-posts:** syndicate post button ([ada4539](https://github.com/getindiekit/indiekit/commit/ada45398dc6625738a7c034cfab9061ca41861dd))
- update locale catalogs ([ff4fecd](https://github.com/getindiekit/indiekit/commit/ff4fecdd200aa6cd7839475a5050426cd60f1b2f))

# [1.0.0-alpha.18](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.17...v1.0.0-alpha.18) (2022-12-14)

### Bug Fixes

- **endpoint-posts:** correct localisation string for widget title ([62a1a3b](https://github.com/getindiekit/indiekit/commit/62a1a3b53367287a2e6c43a72a8289e86bef2e0b))
- **endpoint-posts:** missing parent post name text ([e3c60df](https://github.com/getindiekit/indiekit/commit/e3c60dfb75e115e975ab26ad878de68c3eea53ff))
- **endpoint-posts:** move buttons outside fieldset ([a218438](https://github.com/getindiekit/indiekit/commit/a218438aca2d73657550dceeda171c5ecdfa7e35))
- **endpoint-posts:** use correct response from micropub source url query ([ad7e55c](https://github.com/getindiekit/indiekit/commit/ad7e55cdbd559fa5f688777b430ac5f11398da95))
- **endpoint-posts:** use deleted (not post-status) property to indicate deleted posts ([af1d108](https://github.com/getindiekit/indiekit/commit/af1d10875c9eca3d800ba75bf938021514196332))

### Features

- **endpoint-posts:** categories ([19b9174](https://github.com/getindiekit/indiekit/commit/19b9174eebbdde3a91f4f4479e135c0ddb4f1893))
- **endpoint-posts:** create (note) post ([0309377](https://github.com/getindiekit/indiekit/commit/030937796ff94836f0f24ce6325bac4f33de7934))
- **endpoint-posts:** create article or bookmark post ([b4a7ce8](https://github.com/getindiekit/indiekit/commit/b4a7ce836afe5c681f38aace35a9da1f90419f50))
- **endpoint-posts:** create/update like post ([93bb8d1](https://github.com/getindiekit/indiekit/commit/93bb8d11e317c9a844093deefae1f4dbd5d44b67))
- **endpoint-posts:** create/update reply post ([62da2ed](https://github.com/getindiekit/indiekit/commit/62da2ed2621b12a5c1f9c6485321fd01b906dcf5))
- **endpoint-posts:** create/update repost post ([acb1b2b](https://github.com/getindiekit/indiekit/commit/acb1b2bc79dee31a9f0814328f2d85fdade648d5))
- **endpoint-posts:** create/update rsvp post ([c30ba8f](https://github.com/getindiekit/indiekit/commit/c30ba8f25050bf39b5916674536fd56a68a2afc1))
- **endpoint-posts:** display post status ([facc6ce](https://github.com/getindiekit/indiekit/commit/facc6cecff8973bef138986d134154f141de64bf))
- **endpoint-posts:** edit post ([11fcef9](https://github.com/getindiekit/indiekit/commit/11fcef922dc5ec27cc70851256e014294407a31d))
- **endpoint-posts:** return 404 if no post ([1f37040](https://github.com/getindiekit/indiekit/commit/1f370403b6279cab7b7bd4eba56e20355d0b570a))
- **endpoint-posts:** undelete post ([dc6a92a](https://github.com/getindiekit/indiekit/commit/dc6a92afdb4fe29254a31e6d19d064e776817dc9))
- **endpoint-posts:** update new post url ([f6bd9a6](https://github.com/getindiekit/indiekit/commit/f6bd9a689b7bf274a98a8a42664d7d652c2ce6d3))
- **endpoint-posts:** use details component for file properties ([487bb4b](https://github.com/getindiekit/indiekit/commit/487bb4ba5afd05350c2e27bea00effc21f0e9fd9))

# [1.0.0-alpha.17](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.16...v1.0.0-alpha.17) (2022-12-07)

### Bug Fixes

- **endpoint-posts:** only show widget contents if database ([b884385](https://github.com/getindiekit/indiekit/commit/b884385e62f42bd49436d4c2da1ed48262f51844))

### Features

- **endpoint-posts:** delete post ([af98b4b](https://github.com/getindiekit/indiekit/commit/af98b4be57e4daee4ba855facc97945d496c27b2))
- **endpoint-posts:** homepage widget ([4191e94](https://github.com/getindiekit/indiekit/commit/4191e94fbeb671acecd3e940c29696ee6262982d))
- **endpoint-posts:** use prose for empty state ([daf205f](https://github.com/getindiekit/indiekit/commit/daf205f0b4b1ad510c616967565c34d20d2c8101))

# [1.0.0-alpha.16](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.15...v1.0.0-alpha.16) (2022-12-02)

### Features

- update locale catalogs ([ca0e8a9](https://github.com/getindiekit/indiekit/commit/ca0e8a902439945a71210096f0f5db9bbe97397b))

# [1.0.0-alpha.13](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.12...v1.0.0-alpha.13) (2022-11-23)

### Bug Fixes

- **endpoint-posts:** use base64url encoding for item.id ([b9f71fe](https://github.com/getindiekit/indiekit/commit/b9f71fef086ec477e4ec40e6e2c90bf66b7cc3c6))

# [1.0.0-alpha.12](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.11...v1.0.0-alpha.12) (2022-07-15)

### Bug Fixes

- **endpoint-posts:** use fetch from undici ([d9da860](https://github.com/getindiekit/indiekit/commit/d9da8600e41d7a53502a210cc40af77c8033d6c1))

# [1.0.0-alpha.10](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.9...v1.0.0-alpha.10) (2022-07-12)

**Note:** Version bump only for package @indiekit/endpoint-posts

# [1.0.0-alpha.9](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.8...v1.0.0-alpha.9) (2022-07-12)

### Features

- add Polish localisation from Arookei The Wolf ([5432ddd](https://github.com/getindiekit/indiekit/commit/5432ddd6a2095e7f4fc09ec8517cee8bffdf17a2))
- add Serbian localisation from Anđela Radojlović ([ab54ef7](https://github.com/getindiekit/indiekit/commit/ab54ef74a07f3c7c35aed4959b3addb3f3330fbf))
- **endpoint-posts:** use custom error handler ([217b0b5](https://github.com/getindiekit/indiekit/commit/217b0b55856a5ce32ad3f99e2cd463059a903030))

# [1.0.0-alpha.7](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.6...v1.0.0-alpha.7) (2022-06-17)

### Bug Fixes

- **endpoint-posts:** post count in pagination ([11964db](https://github.com/getindiekit/indiekit/commit/11964db8678b9830e110e7efbd1178025e1d4938))

# [1.0.0-alpha.6](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.5...v1.0.0-alpha.6) (2022-06-14)

### Features

- **endpoint-posts:** split post management into new plug-in ([cb1bf6c](https://github.com/getindiekit/indiekit/commit/cb1bf6c076371218df2fc4876bd48968df68e980))
