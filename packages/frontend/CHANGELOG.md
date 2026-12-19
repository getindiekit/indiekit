# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [1.0.0-beta.32](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.31...v1.0.0-beta.32) (2026-12-19)

### Bug Fixes

* **frontend:** details component styles ([e6dbcf9](https://github.com/getindiekit/indiekit/commit/e6dbcf92c82d7dd60dfec01e77f53ff851eb6730))
* **frontend:** scope editor link handler to its own component ([df07770](https://github.com/getindiekit/indiekit/commit/df077705f4110de9995ed130c4b58839c63bc3e9)), closes [#1041](https://github.com/getindiekit/indiekit/issues/1041)
* **frontend:** show field error style ([c345f61](https://github.com/getindiekit/indiekit/commit/c345f61527a7f191fc445677475b069f4a75898f))
* **frontend:** use length filter instead of length method ([ef95c20](https://github.com/getindiekit/indiekit/commit/ef95c20d87087d7adeb278929f8a387500033cab))

### Features

* **endpoint-posts:** filter posts by several post types ([16a536d](https://github.com/getindiekit/indiekit/commit/16a536dee3af40bcc95c41bb657d73743d5104f9))
* **endpoint-posts:** filter posts with post type links ([2d2ed19](https://github.com/getindiekit/indiekit/commit/2d2ed19359c6c5b4ff8c76ef0773b3ffe946cd0b))
* **endpoint-posts:** head the list of posts with what it shows ([974a07b](https://github.com/getindiekit/indiekit/commit/974a07b378037b70fd912a156e779add7c488540))
* **frontend:** align inline checkboxes in columns ([fc9b27b](https://github.com/getindiekit/indiekit/commit/fc9b27bd8aa0388075ac32a20e7b7c34ef2964e5))
* **frontend:** derive primary colour variants in CSS ([8295275](https://github.com/getindiekit/indiekit/commit/82952759be6593e1712a9a9b54356b6ba3d70c65))
* **frontend:** lay checkboxes out inline ([7bf57e6](https://github.com/getindiekit/indiekit/commit/7bf57e6cc0e3e443b0d11cf4889ca70790c77f8b))
* **frontend:** serve prebuilt scripts and styles ([ea62a4c](https://github.com/getindiekit/indiekit/commit/ea62a4c740237b10b1c9081b7d7d34cdf84a9c3d))
* **frontend:** use attachInternals to manage component error state ([1b0a2ff](https://github.com/getindiekit/indiekit/commit/1b0a2ffa44210184ea964a31b5e57edc15f0e11e))
* **indiekit:** allow serving from a subpath ([9b45947](https://github.com/getindiekit/indiekit/commit/9b45947bcecabee9ac15fa49c97bbdfccd189b0f)), closes [#1037](https://github.com/getindiekit/indiekit/issues/1037)

# [1.0.0-beta.31](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.30...v1.0.0-beta.31) (2026-10-11)

### Bug Fixes

* **frontend:** focus the editor through CodeMirror so mobile keeps its toolbar icons ([4096813](https://github.com/getindiekit/indiekit/commit/409681399a2951a8403c0a4b7995dacebf82f2c5))

# [1.0.0-beta.30](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.29...v1.0.0-beta.30) (2026-10-11)

### Bug Fixes

* **frontend:** close the tabindex clause in add-another's focusable selector ([47b995d](https://github.com/getindiekit/indiekit/commit/47b995d42675d0352689c98c8690225b26254cd2))
* **frontend:** don't drop attributes after one without a value ([24b659a](https://github.com/getindiekit/indiekit/commit/24b659aa5ba8cb92722c6b8c84982d870c3a3e91))
* **frontend:** don't throw looking up elements that may be absent ([88287f1](https://github.com/getindiekit/indiekit/commit/88287f1cead53b31bfde5c2d89b47e8c7371a6e8))
* **frontend:** ensure photo in card layout retains 1:1 aspect ratio ([d143206](https://github.com/getindiekit/indiekit/commit/d14320615f8398a9a10e06ae559ea7da9fd986e3))
* **frontend:** handle missing values in components ([1637377](https://github.com/getindiekit/indiekit/commit/16373774cafb236256acf013b7788dc8fb91d6ad))
* **frontend:** handle non-Error values in component error paths ([7a2170e](https://github.com/getindiekit/indiekit/commit/7a2170e760a9f166fe67ac1d5f253f9af14ceaa1))
* **frontend:** load the app script once the page is parsed ([1bdd4df](https://github.com/getindiekit/indiekit/commit/1bdd4dffb7c71a28289a90bc96ca06a219e4d6f1))
* **frontend:** serve cached page on a slow network, skip cross-origin and auth requests ([c4619ae](https://github.com/getindiekit/indiekit/commit/c4619aea765db73c2507a8f8afb69e7dfddbd4c5)), closes [#936](https://github.com/getindiekit/indiekit/issues/936)
* **indiekit:** only send stack traces and error causes in development ([5df480a](https://github.com/getindiekit/indiekit/commit/5df480a01b996441bd3fca765bd60ec277c2dfc2))

### Features

* add page post type ([8f1fdbe](https://github.com/getindiekit/indiekit/commit/8f1fdbe0c482d4cdede9a69e55690eaa078ad26e)), closes [#954](https://github.com/getindiekit/indiekit/issues/954)
* **frontend:** choose an existing media file from the editor and file fields ([4d71529](https://github.com/getindiekit/indiekit/commit/4d71529bb4daf9514a8f342ab6556875da988bd5))
* **frontend:** replace markdown-it-prism with microlighter ([2d21f8c](https://github.com/getindiekit/indiekit/commit/2d21f8cf4443a39b147ef8d8043d1cfc498035fe))
* **frontend:** use url filter for absolute urls in default layout ([0f8640e](https://github.com/getindiekit/indiekit/commit/0f8640ecfc83d0aaea1a2c5645b4d7ef794ce19d))

# [1.0.0-beta.29](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.28...v1.0.0-beta.29) (2026-08-16)

**Note:** Version bump only for package @indiekit/frontend

# [1.0.0-beta.28](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.27...v1.0.0-beta.28) (2026-07-04)

### Features

* **frontend:** improve markdown link handling ([4bbc622](https://github.com/getindiekit/indiekit/commit/4bbc622776328424e1a8616876c9c7fee5de1128))

# [1.0.0-beta.27](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.26...v1.0.0-beta.27) (2026-03-07)

### Bug Fixes

* **frontend:** dark theme form component styles ([86ec381](https://github.com/getindiekit/indiekit/commit/86ec3819fb9f6b29f677d4981811a9575accb364))
* **frontend:** update input widths ([09d8236](https://github.com/getindiekit/indiekit/commit/09d82368adbb17f5c0e070711984ca7b946a0a43))

# [1.0.0-beta.25](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.24...v1.0.0-beta.25) (2025-12-24)

### Features

* add Brazilian Portuguese localisation from Bruno Pulis ([bd86503](https://github.com/getindiekit/indiekit/commit/bd86503da1970b7276b277c077cb2e2161f4e5c8))
* **frontend:** use built-in nunjucks operators ([ac4d808](https://github.com/getindiekit/indiekit/commit/ac4d808506b0c0a7308c36e8c0be24f88418bf92))

# [1.0.0-beta.24](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.23...v1.0.0-beta.24) (2025-07-11)

### Bug Fixes

* **frontend:** compiled nested css gets corrupted by lightningcss ([9ab7982](https://github.com/getindiekit/indiekit/commit/9ab79823607183219b66dbec03c3b646b523b1ef))

# [1.0.0-beta.21](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.20...v1.0.0-beta.21) (2025-04-13)

### Bug Fixes

* **frontend:** default display of summary disclosure icon ([f986bfe](https://github.com/getindiekit/indiekit/commit/f986bfebc9ea896280e673fe9bdf52143d59cd14))
* **frontend:** z-index of header vs codemirror fullscreen editor ([345de0b](https://github.com/getindiekit/indiekit/commit/345de0b10492fa73e0cbb3aa06d28548c387bd26))

### Features

* add Italian localisation ([8204b7d](https://github.com/getindiekit/indiekit/commit/8204b7dca75ed747d0851fa9c283057c51da5186))

# [1.0.0-beta.20](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.19...v1.0.0-beta.20) (2025-03-29)

### Bug Fixes

* **frontend:** don’t add margin above first heading in prose ([299cce6](https://github.com/getindiekit/indiekit/commit/299cce67f4742c6d06bf97469f160c50bae7229e))
* **frontend:** increase z-index of header ([c7104a5](https://github.com/getindiekit/indiekit/commit/c7104a5b2c8016db849e160153e3a98bab68dace))
* **frontend:** only use monospace for time inside a footer ([d0bd5dc](https://github.com/getindiekit/indiekit/commit/d0bd5dca64f9bcf43fc99fcf13aae16ed1d6be2e))
* **frontend:** reduce space above card footer ([83707d6](https://github.com/getindiekit/indiekit/commit/83707d6e7b294135073e06fa66dcdca2df71eeb3))
* **frontend:** show optional text on checkboxes fieldset ([7b41927](https://github.com/getindiekit/indiekit/commit/7b41927fc6ffaf25ea1849ed9eab9fbce22cf64d))

### Features

* **frontend:** allow additional links in card body ([10101d4](https://github.com/getindiekit/indiekit/commit/10101d4816a931d2ad9499862a6488456154c84c))
* **frontend:** avatar component ([a9902de](https://github.com/getindiekit/indiekit/commit/a9902de30c0599c1923fdba5c6feb996164a1eee))
* **frontend:** don’t excerpt card description ([2d333a4](https://github.com/getindiekit/indiekit/commit/2d333a40f6267c3080dfcd196945320dc3eb6847))
* **frontend:** mention component ([ee3a9d5](https://github.com/getindiekit/indiekit/commit/ee3a9d5d9982fb36748f14f1dc03d03c6a7fd4b7))
* **frontend:** mention icon ([9bb8388](https://github.com/getindiekit/indiekit/commit/9bb838827040628b893ee2d794f5718a6869850b))
* **frontend:** replace rollup with esbuild ([f659476](https://github.com/getindiekit/indiekit/commit/f65947646105dbbdaa25cf929ee1295a415d7994))
* **frontend:** support different card uses ([c6a6b9c](https://github.com/getindiekit/indiekit/commit/c6a6b9cda172d4625f6d0f55d5d9df0de4ab5184))
* **frontend:** use excerpt method from util package ([2965e6d](https://github.com/getindiekit/indiekit/commit/2965e6d9dbdeb2487d518ccffdf7dc6c2f7a5e92))
* **frontend:** user component ([68a4e2f](https://github.com/getindiekit/indiekit/commit/68a4e2fe5abe6d2e8f35bedf7f9f768fc30a870c))
* **util:** formatLocalToZonedDate helper ([361fe13](https://github.com/getindiekit/indiekit/commit/361fe135160db66c233a2a29b0b84e97aec2c7b8))

# [1.0.0-beta.19](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.18...v1.0.0-beta.19) (2024-10-08)

**Note:** Version bump only for package @indiekit/frontend

# [1.0.0-beta.18](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.17...v1.0.0-beta.18) (2024-08-25)

### Bug Fixes

* **frontend:** allow detail summary to wrap. fixes [#753](https://github.com/getindiekit/indiekit/issues/753) ([c8cdb89](https://github.com/getindiekit/indiekit/commit/c8cdb899a57290ea2659ffbe4a1c8db1b95c3593))

# [1.0.0-beta.17](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.16...v1.0.0-beta.17) (2024-05-11)

### Bug Fixes

* **frontend:** date input focus background colour ([7722750](https://github.com/getindiekit/indiekit/commit/7722750e9319c91f3279ebc5e5a5fa62f19b65d6))
* **frontend:** unset token header styles ([0617dc4](https://github.com/getindiekit/indiekit/commit/0617dc4255b297bdc2b337c3b89d30f3b7c9d28d))

### Features

* **frontend:** remove global letter spacing ([5f695c7](https://github.com/getindiekit/indiekit/commit/5f695c78ad94910782f59f8ffb9b6af48e47ca95))

# [1.0.0-beta.16](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.15...v1.0.0-beta.16) (2024-04-19)

**Note:** Version bump only for package @indiekit/frontend

# [1.0.0-beta.15](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.14...v1.0.0-beta.15) (2024-04-19)

### Bug Fixes

* **frontend:** fix textarea shift on focus ([8ea2cbf](https://github.com/getindiekit/indiekit/commit/8ea2cbf48742c42c8bd6731688e85c98e9395408))
* **frontend:** move error message before tag input ([4e7dd1d](https://github.com/getindiekit/indiekit/commit/4e7dd1db6844df64872edefafff901bb4ad62bed))
* **frontend:** replace hard-coded media endpoint with value provided in attribute ([f4f72f2](https://github.com/getindiekit/indiekit/commit/f4f72f285a3f98ca83a28e33a5b25ffdd4951451))

### Features

* add Hindi localisation from Sesa Malinda ([3fb8e5c](https://github.com/getindiekit/indiekit/commit/3fb8e5c619ae73a4820e3a61b320472e70e403d7))
* pass timeZone to date format filter ([4a7a08b](https://github.com/getindiekit/indiekit/commit/4a7a08bb61e4afd871d201d991b5a3684b528df9))

# [1.0.0-beta.14](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.13...v1.0.0-beta.14) (2024-04-16)

### Bug Fixes

* **frontend:** increase size of logo in maskable icon ([b48c3db](https://github.com/getindiekit/indiekit/commit/b48c3db9244beab7fd028f8724519ad6fb07be0b))
* **frontend:** only resize share preview when parent form ([c071059](https://github.com/getindiekit/indiekit/commit/c07105990049f133a03ac2ae58caf30e1e69b7d1))
* **frontend:** style misspelt words in markdown editor ([e4fb607](https://github.com/getindiekit/indiekit/commit/e4fb607fe7a253945ac7672131caee1feac0d8f0))
* **frontend:** svg icons with titles should be focusable ([cc5fde9](https://github.com/getindiekit/indiekit/commit/cc5fde9f4187deb2dda18b5155df8d59e17ae034))
* **frontend:** use explicit image dimensions ([5800028](https://github.com/getindiekit/indiekit/commit/5800028e953bf4d551687b5d19fcd8ae768e87b1))

### Features

* **frontend:** add icon option to warning component ([55c2c2f](https://github.com/getindiekit/indiekit/commit/55c2c2fbc1016e874f277c5bbf5a887a7787e021))
* **frontend:** add sanitizer for tag input ([e0b47db](https://github.com/getindiekit/indiekit/commit/e0b47dbc6e553892cba8b08fad58880d8cd00b9a))
* **frontend:** add shortcut icon function ([8d77a53](https://github.com/getindiekit/indiekit/commit/8d77a5314cefb846d58ce719dabd182ac56fb12b))
* **frontend:** create a new tag when comma key pressed ([08906d1](https://github.com/getindiekit/indiekit/commit/08906d1136ebdd9470afcec5e0d63375a3abca70))
* **frontend:** export theme color helpers ([5322184](https://github.com/getindiekit/indiekit/commit/5322184f2ec4740804c8f91ea7981da6a25cc611))
* **frontend:** increase font size of actions component ([a9b3415](https://github.com/getindiekit/indiekit/commit/a9b3415fb6ab8881ecb93583f53bd25b4b09bc1c))
* **frontend:** move actions below heading ([14aa3e1](https://github.com/getindiekit/indiekit/commit/14aa3e11ac6c0f58bc9d06569066d3f358432055))
* **frontend:** offline icon ([0c0d9d6](https://github.com/getindiekit/indiekit/commit/0c0d9d615ca09d8b072d4fd3a0e71c92d294215b))
* **frontend:** option to not show hidden prefix for warning text ([2a66c36](https://github.com/getindiekit/indiekit/commit/2a66c36782aa80e8c5c1d4439753b94350ea9657))
* **frontend:** service worker ([799134c](https://github.com/getindiekit/indiekit/commit/799134c4dc996c0f24b600e282d0febaef39ec50))
* **frontend:** update app icon function to take purpose ([7bc22c6](https://github.com/getindiekit/indiekit/commit/7bc22c6c622f727d9bcb7ccaceba798228799701))
* **frontend:** update path to apple-touch-icon ([aea2f54](https://github.com/getindiekit/indiekit/commit/aea2f540c6834b0339f190202f53803745e26e8d))
* **frontend:** use fixed min, not customisable max height for markdown editor ([3af3cfa](https://github.com/getindiekit/indiekit/commit/3af3cfa67c8feadd9a45c43283e52bb483bd0fd9))
* **frontend:** use theme color based on color scheme ([c66b7a3](https://github.com/getindiekit/indiekit/commit/c66b7a39cf0a5ee854717a1403958d8ae2c88a8a))
* **indiekit:** use service worker ([fac293a](https://github.com/getindiekit/indiekit/commit/fac293adb0450b2b62107355b7f75e9715ea08f1))

# [1.0.0-beta.13](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.12...v1.0.0-beta.13) (2024-04-10)

### Bug Fixes

* **frontend:** check for hint in tag input before insertion ([d55e936](https://github.com/getindiekit/indiekit/commit/d55e93629575c00ac9e0b2675b24d01a2bd59700))

# [1.0.0-beta.12](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.11...v1.0.0-beta.12) (2024-04-09)

### Bug Fixes

* **frontend:** check for textarea character count before updating ([309b11f](https://github.com/getindiekit/indiekit/commit/309b11fe5cf41b786d715de3a170b23446c7094c))
* **frontend:** header background colour in dark mode ([508343c](https://github.com/getindiekit/indiekit/commit/508343cefb09fdf9918d789177aeb1602673e5a2))
* **frontend:** resolve fetched error message in file upload component ([dc6174a](https://github.com/getindiekit/indiekit/commit/dc6174a385000148371c01640e17b0b59c9a678b))

### Features

* **frontend:** replace widont filter with text-wrap balance ([60d4dec](https://github.com/getindiekit/indiekit/commit/60d4deca1e69cda2fe0fc415d2b2fab7c70258e9))

# [1.0.0-beta.11](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.10...v1.0.0-beta.11) (2024-04-09)

### Bug Fixes

* **frontend:** resolve path to css imported from node_modules ([b369ced](https://github.com/getindiekit/indiekit/commit/b369ced90db49325c378b632b5f3993914d1ca19))

# [1.0.0-beta.10](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.9...v1.0.0-beta.10) (2024-04-08)

### Bug Fixes

* **frontend:** add class to file path input ([4afca24](https://github.com/getindiekit/indiekit/commit/4afca24d578440e323fdc174fd06d38724fe88b6))
* **frontend:** add implicit tags. fixes [#707](https://github.com/getindiekit/indiekit/issues/707) ([e7901e0](https://github.com/getindiekit/indiekit/commit/e7901e00cd4874bbd3c3504b7457d6f695def9f3))
* **frontend:** adjust heading spacing ([60524c4](https://github.com/getindiekit/indiekit/commit/60524c44afa59b975ff8c8a818d4cd5c336a9f72))
* **frontend:** don’t count markdown syntax in character count component ([90812c5](https://github.com/getindiekit/indiekit/commit/90812c5d3a47f72714bd96aeb19f0afd3f5f1687))
* **frontend:** prevent re-cloning of file picker in file input ([c115498](https://github.com/getindiekit/indiekit/commit/c11549890e452bbe72a76836158f4b385533ba7b))
* **frontend:** prevent re-cloning of find button in geo input ([7168c47](https://github.com/getindiekit/indiekit/commit/7168c4760853371e503a2f1afe5c24fac2ddd292))
* **frontend:** remove unused data attribute ([4183980](https://github.com/getindiekit/indiekit/commit/41839806713b3e423332a7ec50801f19ea1484c2))
* **frontend:** use browser exports in bundle ([d9aa206](https://github.com/getindiekit/indiekit/commit/d9aa2062b29e4be01ec270e6e4e1ed87610b93f9))

### Features

* **frontend:** add easy-markdown-editor ([714b8aa](https://github.com/getindiekit/indiekit/commit/714b8aa3f2d709557b253e88b7821c4df6648a75))
* **frontend:** add hairline border to full screen editor toolbar ([8c78cc7](https://github.com/getindiekit/indiekit/commit/8c78cc737f63d71629a66994babcd3ba490e3177))
* **frontend:** bundle javascript as es module ([47a58d6](https://github.com/getindiekit/indiekit/commit/47a58d604daec9ec9735b656b1ff85f22be90474))
* **frontend:** disable character-count component ([a6b0173](https://github.com/getindiekit/indiekit/commit/a6b0173a95ec0f6717229ce3ce058b6f897acd1b))
* **frontend:** file upload input component ([6082299](https://github.com/getindiekit/indiekit/commit/6082299615abc295008588bf7c78ee2a14430cbe))
* **frontend:** minify javascript bundle ([558f546](https://github.com/getindiekit/indiekit/commit/558f546ab923f705412bee843d91ce203694cb03))
* **frontend:** progress component ([e3b3791](https://github.com/getindiekit/indiekit/commit/e3b379190bc210376f19eaba852605c5f69a17f1))
* **frontend:** remove web font ([d21ad28](https://github.com/getindiekit/indiekit/commit/d21ad2837c855396100fbabaeb7e86b029bf822d))
* **frontend:** sticky glass header ([96ea922](https://github.com/getindiekit/indiekit/commit/96ea92239c3cf04fac6e6efdd66f954c6128e13c))
* **frontend:** strip final slash from pathless friendly url ([6f24cfa](https://github.com/getindiekit/indiekit/commit/6f24cfaccdabf990c997de5534642aaeb51c671f))
* **frontend:** support common markdown extensions ([3cf0b90](https://github.com/getindiekit/indiekit/commit/3cf0b90d78dff0a1c06f9d3f44d0f9357fcbef22))
* **frontend:** swap in webfont when loaded ([0e2fbcf](https://github.com/getindiekit/indiekit/commit/0e2fbcf41c1bbf2530ba42f92d83eb205d231180))
* **frontend:** update borders on block pagination ([e39c6e7](https://github.com/getindiekit/indiekit/commit/e39c6e7337171d5cce8886c1533b70791bc2fbbd))
* **frontend:** use application css and js paths ([d235828](https://github.com/getindiekit/indiekit/commit/d2358287afd8b6e8bafce8bef1adc3130c4ca605))

# [1.0.0-beta.9](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.8...v1.0.0-beta.9) (2024-03-10)

### Bug Fixes

* **frontend:** use em-based sizing for checkboxes and radios ([b987197](https://github.com/getindiekit/indiekit/commit/b98719788bebd1cf6f34685769a240e2251e7318))

# [1.0.0-beta.8](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.7...v1.0.0-beta.8) (2024-03-03)

### Bug Fixes

* **frontend:** adjust icon spacing in badge component ([717817b](https://github.com/getindiekit/indiekit/commit/717817bf8eb5f67596e54833930fcacb0f24c2f2))
* **frontend:** conditional checkbox and radio inline padding ([c39017d](https://github.com/getindiekit/indiekit/commit/c39017d0051222bb8d238f95e6833cee3892db68))
* **frontend:** details spacing ([e493f85](https://github.com/getindiekit/indiekit/commit/e493f854c99694f9d8754742874cc1927eb069b9))
* **frontend:** error colors with dark scheme ([ccc68be](https://github.com/getindiekit/indiekit/commit/ccc68be7d46053c46a5143a8fcf76cd5e3748f79))
* **frontend:** error message spacing ([ba2761e](https://github.com/getindiekit/indiekit/commit/ba2761eb89aab88c613626cef641440ce2dc43f1))
* **frontend:** event-duration spacing ([dc211b9](https://github.com/getindiekit/indiekit/commit/dc211b978f33df7a15238c661ffc128577306b96))
* **frontend:** field spacing in fieldset group ([771e5c5](https://github.com/getindiekit/indiekit/commit/771e5c5914037df0f64cd8c00a166378d2e644fb))
* **frontend:** focused text colour for detail summary ([cc67ab8](https://github.com/getindiekit/indiekit/commit/cc67ab878f3c88a7b7f400d05a1b9f47fc90b1e4))
* **frontend:** force datetime input height on iOS ([d1ea3db](https://github.com/getindiekit/indiekit/commit/d1ea3db2f56c811bd1799b1050fbff49f5eef442))
* **frontend:** head order ([3968e06](https://github.com/getindiekit/indiekit/commit/3968e06a1f5b223080adb427d5055170e74b1990))
* **frontend:** hint spacing ([28cf9a2](https://github.com/getindiekit/indiekit/commit/28cf9a26e358f01d9a0e3af016b656870f4a98c8))
* **frontend:** label typography ([0c3a37d](https://github.com/getindiekit/indiekit/commit/0c3a37da0bac63d9827b0ba1d660a0d9044b1180))
* **frontend:** mark title in card component as safe ([3b374ac](https://github.com/getindiekit/indiekit/commit/3b374acecae101a59ce9089592884cfed4cfa8a8))
* **frontend:** more specific selector for tag component styles ([da5db8c](https://github.com/getindiekit/indiekit/commit/da5db8ca1559624c7d854f0094891b904de568b6))
* **frontend:** only add aria-labelledby if section has title ([db7ea28](https://github.com/getindiekit/indiekit/commit/db7ea28a1df97989c41e797c098a8ce07c541a1e))
* **frontend:** only add aria-labelledby if widget has title ([8565cbf](https://github.com/getindiekit/indiekit/commit/8565cbffd98afe2e25e3a2eff9cad61b645a8247))
* **frontend:** only apply min-block-size to authorize component when it contains client icon ([c3bbd6c](https://github.com/getindiekit/indiekit/commit/c3bbd6c3de0514fba0a8d009cabd82f29f59b901))
* **frontend:** prevent horizontal scrolling ([54d2850](https://github.com/getindiekit/indiekit/commit/54d285046842d1d4ad825d8e82092275e09ab0e4))
* **frontend:** remove any errors when cloning another item ([0a38ff9](https://github.com/getindiekit/indiekit/commit/0a38ff9d117cb8476f68ae07c7ae451643b3372f))
* **frontend:** remove width on datetime-local input ([e175dd1](https://github.com/getindiekit/indiekit/commit/e175dd14916f8cf8d2c38436bb943e81a73a906e))
* **frontend:** show full error name in notification banner ([b21db87](https://github.com/getindiekit/indiekit/commit/b21db8703ec8f7d8c9c6c61196d116b21966232a))
* **frontend:** tag input input width ([9c0a9fe](https://github.com/getindiekit/indiekit/commit/9c0a9fe69f6f18a4c1316f64008b9819ceace446))
* **frontend:** use fixed value for xs space ([6e64bd5](https://github.com/getindiekit/indiekit/commit/6e64bd5814f0e4d9abe23f4e973c20c6b8877d0a))
* **frontend:** use option to enable inline radios ([b22d42b](https://github.com/getindiekit/indiekit/commit/b22d42b63428e4037275a32024382fa3e894e06b))
* provide add another list in caller ([5f8f33e](https://github.com/getindiekit/indiekit/commit/5f8f33ed1b62e5817aa02a29de1d052d5b2b1fc5))
* show localised date in cards ([f03f608](https://github.com/getindiekit/indiekit/commit/f03f60850731cd36990ac4705222a827e81a5522))

### Features

* add swedish localisation from [@carlrafting](https://github.com/carlrafting) ([37f2124](https://github.com/getindiekit/indiekit/commit/37f2124dabbf6272ebb94a90f17c7758a9962a37))
* **frontend:** add border to inline fieldset ([fe30dc1](https://github.com/getindiekit/indiekit/commit/fe30dc1ceab1e69db4bb83bcd156a0dd6e619c33))
* **frontend:** add items conditional to checkbox and radio components ([28892be](https://github.com/getindiekit/indiekit/commit/28892be40b4cab1471fc0fd28a64580563885a1d))
* **frontend:** additional prose styles ([14188fc](https://github.com/getindiekit/indiekit/commit/14188fc5238648b24b2c941edf59633dcb858edd))
* **frontend:** allow radios to be marked as optional ([5a39225](https://github.com/getindiekit/indiekit/commit/5a39225074c027ac4a6cd7844d2622ba100672d1))
* **frontend:** character count component ([621d582](https://github.com/getindiekit/indiekit/commit/621d582835d6c4ac2960856b219e4978c3b32156))
* **frontend:** cross, location and tick icons ([48ac368](https://github.com/getindiekit/indiekit/commit/48ac368b8094dae0bd93e5dca31f7b8aa0b201fd))
* **frontend:** event duration component ([d126e61](https://github.com/getindiekit/indiekit/commit/d126e61e924ad4a6e5f57dbb57f16f6bef115d16))
* **frontend:** isArray filter ([41060db](https://github.com/getindiekit/indiekit/commit/41060db435c958a9d7a144b40033e5f60539320b))
* **frontend:** jam post icon ([9b5bc48](https://github.com/getindiekit/indiekit/commit/9b5bc487e49c35e19427f7839ce2e0d1e2d39a6f))
* **frontend:** resize share preview window to fit form ([5f95f51](https://github.com/getindiekit/indiekit/commit/5f95f51473b8e8dba1b14947ffb822fcdaab924e))
* **frontend:** simplify minimal ui layout on narrower viewports ([925ebbf](https://github.com/getindiekit/indiekit/commit/925ebbf195c3287732edff0c634343bbf1896627))
* **frontend:** split offset and group fieldset modifiers ([435ea84](https://github.com/getindiekit/indiekit/commit/435ea84c979a5d89a9abb5d32b5f98236a9e40e5))
* **frontend:** tag component ([bf04eb9](https://github.com/getindiekit/indiekit/commit/bf04eb9e269745e1d12321cd7ed6c6aa8c68d2c2))
* **frontend:** update app icon ([b73cf33](https://github.com/getindiekit/indiekit/commit/b73cf33b86b2fbed9116c6b86fe4312a02076487))
* **frontend:** use normal font style for citations ([048635c](https://github.com/getindiekit/indiekit/commit/048635cfad4f3ee56c58edf57b6ccfe2a358ffde))

# [1.0.0-beta.7](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.6...v1.0.0-beta.7) (2023-11-07)

### Bug Fixes

* **frontend:** secondary button color ([2cbefc7](https://github.com/getindiekit/indiekit/commit/2cbefc733b0e984166ffd5849479728007d609bb))

# [1.0.0-beta.6](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.5...v1.0.0-beta.6) (2023-11-06)

### Bug Fixes

* add missing indonesian translations ([ed3a9ce](https://github.com/getindiekit/indiekit/commit/ed3a9ce4ed4a30655e64169062faf06ecfe78819))
* **frontend:** don’t use client-side validation on forms ([66eb7c9](https://github.com/getindiekit/indiekit/commit/66eb7c99fbbbc947b7c0cda3df26919d172b943a))
* **frontend:** fix css nesting ([84afe66](https://github.com/getindiekit/indiekit/commit/84afe664d61b58f3a0d17fcf5bcafdd7e4495da4))
* **frontend:** missing add another list item ([f428367](https://github.com/getindiekit/indiekit/commit/f428367e9be0569254129e8a444e8c55a6ad050b))
* **frontend:** remove background from file input ([fa8d337](https://github.com/getindiekit/indiekit/commit/fa8d3374aa93ee1214a3e982eb1919176891daa4))
* **frontend:** remove spacing around summary keys ([d6d8f53](https://github.com/getindiekit/indiekit/commit/d6d8f534804f22a2848bfdb72fa5128760d9b842))
* **frontend:** small icon in small button ([a193a27](https://github.com/getindiekit/indiekit/commit/a193a275b39e9fa2f6707720cf4d201c81a65a88))

### Features

* add Latin American Spanish localisation from Claudia Botero ([8898656](https://github.com/getindiekit/indiekit/commit/8898656ab4b90c25321b6cd4aa3354eb76babc26))
* **frontend:** add another component ([0fa5e0a](https://github.com/getindiekit/indiekit/commit/0fa5e0a9291ab4046e83ead87a5b18cd8bcb813b))
* **frontend:** add attributes to fieldset legend ([084023a](https://github.com/getindiekit/indiekit/commit/084023ae04708355d6ea76342d078ed86b1de90b))
* **frontend:** add caller to input component ([e98f044](https://github.com/getindiekit/indiekit/commit/e98f044d495bd2988baa4cf765eb0687898e14c9))
* **frontend:** add element wrapping utility ([cfcfe3d](https://github.com/getindiekit/indiekit/commit/cfcfe3d536c54790e93d293155c1d214cba841b7))
* **frontend:** add localDate filter ([35bd0b3](https://github.com/getindiekit/indiekit/commit/35bd0b323ebd72f8d9fd3c77feb009a20810f618))
* **frontend:** apply focus styles to programmatically focused elements ([9c865fb](https://github.com/getindiekit/indiekit/commit/9c865fb6f611635e08ecdf80eb6d709d560250ee))
* **frontend:** conditional checkboxes ([9b6a640](https://github.com/getindiekit/indiekit/commit/9b6a64061632ea9b7276d06732a25500fdb4b1d0))
* **frontend:** conditional radios ([2c2b6b4](https://github.com/getindiekit/indiekit/commit/2c2b6b4424d9e2ba20ea832a14a0e695b0703806))
* **frontend:** customisable button padding ([1b5f278](https://github.com/getindiekit/indiekit/commit/1b5f278dbfe0d2497b6db79e1dbc85f96850f119))
* **frontend:** element option on field component ([27cca75](https://github.com/getindiekit/indiekit/commit/27cca75747931e68885b800b2126d58a015257f8))
* **frontend:** exclusive checkbox behaviour ([b722b0b](https://github.com/getindiekit/indiekit/commit/b722b0b52773491b78daec6e51f092ae0924971a))
* **frontend:** fieldset group styles ([f4dafd7](https://github.com/getindiekit/indiekit/commit/f4dafd7ed9106380721c4319c7d89d65ad90fc50))
* **frontend:** global helper to get field data ([54acbf4](https://github.com/getindiekit/indiekit/commit/54acbf4c87021b130169d53e0f9f840f02479249))
* **frontend:** icon only button component ([e7f96c2](https://github.com/getindiekit/indiekit/commit/e7f96c224a22e3e4fd349b0910cb25c2bef7c1a9))
* **frontend:** id option for summary row keys ([48de30b](https://github.com/getindiekit/indiekit/commit/48de30bfe8a5d28637a27baa4506aae8bf1a6235))
* **frontend:** increase size of touch icon ([4bb7cc1](https://github.com/getindiekit/indiekit/commit/4bb7cc188efeff0b6ed53ca5a39bed4087ded1ae))
* **frontend:** link to web app manifest ([caaa34f](https://github.com/getindiekit/indiekit/commit/caaa34ff1ddd45bed8bc20e6c16eee56ee4f620e))
* **frontend:** option to add icon title ([e145311](https://github.com/getindiekit/indiekit/commit/e145311434dec45902739396d0e441959a146d54))
* **frontend:** slugify error-list paths ([daec422](https://github.com/getindiekit/indiekit/commit/daec422ed9bb9482a9ccfe914b74683f83a13c37))
* require node.js v20 ([4785170](https://github.com/getindiekit/indiekit/commit/47851702ebbc1372c468cedfecbc05e1111605ff))
* use url input type with placeholder ([e958fa3](https://github.com/getindiekit/indiekit/commit/e958fa3a067ac6a1d61130102075d671f7f0c646))

# [1.0.0-beta.5](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.4...v1.0.0-beta.5) (2023-08-04)

### Bug Fixes

* **frontend:** max inline size for images ([97d9c8c](https://github.com/getindiekit/indiekit/commit/97d9c8c80a0fe570d035b5c36ca925086e44c107))
* **frontend:** missing warning icon fallback text ([18bb9b2](https://github.com/getindiekit/indiekit/commit/18bb9b25092ff14e9ef33fe5a190559d0a4f645e))
* **frontend:** token input focus trap. fixes [#578](https://github.com/getindiekit/indiekit/issues/578) ([0b03990](https://github.com/getindiekit/indiekit/commit/0b0399004e3f6bbe7a2b94318a9c231730568a53))
* **frontend:** warning button hover colour ([0d0f367](https://github.com/getindiekit/indiekit/commit/0d0f367a289091f71c685df2ca173c38e68129c4))
* **frontend:** warning text spacing ([919e2a3](https://github.com/getindiekit/indiekit/commit/919e2a3624d9eab3cf63a0475428f32abf48b98e))

### Features

* **frontend:** accessible tag input component ([f437c22](https://github.com/getindiekit/indiekit/commit/f437c22d20778e8aa8dad73d5fba66e2db20f0fd))
* **frontend:** add card component to default layout ([4c7bbd9](https://github.com/getindiekit/indiekit/commit/4c7bbd955599d1d6b8bde3428799d2829be2990f))
* **frontend:** add heading level option for card component ([0a1bcd5](https://github.com/getindiekit/indiekit/commit/0a1bcd53b3ee135b096e8324e255644c18558726))
* **frontend:** add photo option to heading component ([72ffad4](https://github.com/getindiekit/indiekit/commit/72ffad426a780416a6835030bfb5a528ac38139f))
* **frontend:** add photo to document heading ([142bf29](https://github.com/getindiekit/indiekit/commit/142bf29f6690f9be1d843c8792644ce9d0f0a233))
* **frontend:** disable automatic linking in markdown ([03e2d93](https://github.com/getindiekit/indiekit/commit/03e2d9314b6339ec49a92d28a4661f80ce4701fe))
* **frontend:** except custom back link text ([b93db16](https://github.com/getindiekit/indiekit/commit/b93db167160f44f08c32affbc10d9d000bbe007c))
* **frontend:** remove deprecated pagination localisations ([b08559f](https://github.com/getindiekit/indiekit/commit/b08559f84a490bd63099e14fc29afc7d29bfdfb1))
* **frontend:** simpler card footer layout ([79e5da8](https://github.com/getindiekit/indiekit/commit/79e5da82630da3204467ba8d288eb65a7fb8b0a4))
* **frontend:** simpler text for geo input button ([e660b78](https://github.com/getindiekit/indiekit/commit/e660b78c409e7455f7f0df50730721d902fc58e1))
* **frontend:** update samp text style ([b13f80f](https://github.com/getindiekit/indiekit/commit/b13f80f534d8acaa9da03474e00dec8e20f397fc))
* update french localisation strings ([b649a77](https://github.com/getindiekit/indiekit/commit/b649a77809af34072776af3b89fa4a0d1190e098))

# [1.0.0-beta.4](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.3...v1.0.0-beta.4) (2023-07-02)

### Bug Fixes

* **frontend:** add block padding to details ([70c4494](https://github.com/getindiekit/indiekit/commit/70c44948f5504a1e4ffac42cce88162deaec60a2))
* **frontend:** conditionally show pagination ([be536ee](https://github.com/getindiekit/indiekit/commit/be536ee7cc9df94ee6ae783dc0183b4ec4adb16c))
* **frontend:** correct type JSON.stringify replacer ([0366a2b](https://github.com/getindiekit/indiekit/commit/0366a2bb36515679225c86825f24247698b5d82d))
* **frontend:** correct value for classes global ([9ef433f](https://github.com/getindiekit/indiekit/commit/9ef433f93d635137256006760605d57898ff7eb9))
* **frontend:** options in details component ([fe7e797](https://github.com/getindiekit/indiekit/commit/fe7e7970b2f0477c86455372b83f357f2fc9629a))

### Features

* **frontend:** details in notification component ([9a42bad](https://github.com/getindiekit/indiekit/commit/9a42bad6c18a1388d3fdf714da10f01dc8ce6a30))
* **frontend:** pass details to notification component ([a03562e](https://github.com/getindiekit/indiekit/commit/a03562ef2ac654b35e9058b0bfa9da1a980b9d71))
* **frontend:** remove pages global ([2f3f645](https://github.com/getindiekit/indiekit/commit/2f3f645a6eca9ce7b4b8789042baaf5ee15364e8))
* **frontend:** remove results summary from pagination component ([2245d8e](https://github.com/getindiekit/indiekit/commit/2245d8e0daf342ca469b049699eeb8cb353fcf41))

# [1.0.0-beta.3](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.2...v1.0.0-beta.3) (2023-05-19)

### Bug Fixes

* **frontend:** allow for conditional summary rows. fixes [#599](https://github.com/getindiekit/indiekit/issues/599) ([2851eff](https://github.com/getindiekit/indiekit/commit/2851eff2168568f1596e157c14f6f895e6600bf4))
* **frontend:** correct heading hierarchy in preview component ([4681e51](https://github.com/getindiekit/indiekit/commit/4681e51fae59f1d3cf53606719d66011f29630b6))
* **frontend:** increase text contrast in syntax highlighting ([078dfab](https://github.com/getindiekit/indiekit/commit/078dfab8f467f817919e1a10d1fdb1f7d8e00656))
* **frontend:** increase text contrast of preview placeholder ([5a51dc1](https://github.com/getindiekit/indiekit/commit/5a51dc194acba728e69158b7a2c7a4ecb747d8e7))
* **frontend:** prevent indented textarea content. fixes [#560](https://github.com/getindiekit/indiekit/issues/560) ([b4cbd4b](https://github.com/getindiekit/indiekit/commit/b4cbd4bcbd4ea38035c2694b3e504f1a5b37c9b2))

### Features

* add simplified chinese ([70cbb8b](https://github.com/getindiekit/indiekit/commit/70cbb8b773e59f4fa8c8eed47486a5ebaf2dbcf9))
* **frontend:** return undefined for unknown icon name ([bda5ff1](https://github.com/getindiekit/indiekit/commit/bda5ff19982682a1c5da5ea6b9b53abea7196af5))

# [1.0.0-beta.2](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.1...v1.0.0-beta.2) (2023-01-12)

### Bug Fixes

* **frontend:** don’t return attributes with falsy values ([37e15d5](https://github.com/getindiekit/indiekit/commit/37e15d59a825c1ad9c27d5db408891ca0fcb7e9a))
* **frontend:** flow relative values not widely supported ([9b7c7dc](https://github.com/getindiekit/indiekit/commit/9b7c7dc034f6902632b022ddee403725d8f081ad))
* **frontend:** prevent img overflowing container ([71f2856](https://github.com/getindiekit/indiekit/commit/71f285670912ba84271df31388774939a0026609))

### Features

* **frontend:** container utility ([47a979b](https://github.com/getindiekit/indiekit/commit/47a979b1aa41f263e7a9a7c62184205e53cd24f9))
* **frontend:** itemId global ([7bf85bc](https://github.com/getindiekit/indiekit/commit/7bf85bce4352c1c9acbd8999c54c189ab0c73e97))
* **frontend:** linkTo filter ([b7c3f18](https://github.com/getindiekit/indiekit/commit/b7c3f18624b7fcf1625f1d690c3a3e6cb1735a56))
* **frontend:** option to disable auto focus on notification banner ([797fb8b](https://github.com/getindiekit/indiekit/commit/797fb8b7c5b01996b346b15f831f25ba32923939))
* **frontend:** token input component macro ([68e7de6](https://github.com/getindiekit/indiekit/commit/68e7de657d314e74f9489184dfc506bfb8a9c3c6))

# [1.0.0-beta.1](https://github.com/getindiekit/indiekit/compare/v1.0.0-beta.0...v1.0.0-beta.1) (2022-12-28)

### Bug Fixes

- **frontend:** allow fieldset to be marked as optional ([61e5ef4](https://github.com/getindiekit/indiekit/commit/61e5ef4552419d2fa32393212a25135dfd012585))
- **frontend:** button padding and positioning ([7cf57bb](https://github.com/getindiekit/indiekit/commit/7cf57bb8d17abbc21bfc97df03c82ada471f6fe5))
- **frontend:** consistent focus behaviour across components ([97c9f4f](https://github.com/getindiekit/indiekit/commit/97c9f4f6cf08a77b9c2602beda0c51500ef95351))
- **frontend:** correct element for error message ([6e1aa93](https://github.com/getindiekit/indiekit/commit/6e1aa930993ea0de41c408302bbd41977df091f5))
- **frontend:** fieldset spacing, one more time ([3f70724](https://github.com/getindiekit/indiekit/commit/3f70724f502ebe5792247b7c955b2c4b30bf8907))
- **frontend:** increase excerpt length ([618a59f](https://github.com/getindiekit/indiekit/commit/618a59fa80962171483e29f0a38138ae7aaea57f))
- **frontend:** input width classes designed to accept wider font ([320d754](https://github.com/getindiekit/indiekit/commit/320d7542adfba51f6aed464c96a272b0da80db4d))
- **frontend:** padding shift on focus ([a0966df](https://github.com/getindiekit/indiekit/commit/a0966df2ce6cf260f3a9e1eaff864814fbb7ad22))
- **frontend:** reduce prominence of details border ([f2712bf](https://github.com/getindiekit/indiekit/commit/f2712bf37bdf8b98ea8f573ce498f2c426d6bb81))
- **frontend:** visual alignment of badge text ([56b84aa](https://github.com/getindiekit/indiekit/commit/56b84aa81c635cb221ecf987249d0eacba7e3a13))
- pagination wraps if list width exceed container width ([4fd56e2](https://github.com/getindiekit/indiekit/commit/4fd56e22d89d31124f03a82ad167c1e34cce4442)), closes [getindiekit/indiekit#550](https://github.com/getindiekit/indiekit/issues/550)

### Features

- **frontend:** allow for boolean attributes ([191c9da](https://github.com/getindiekit/indiekit/commit/191c9dad27e1ee61a4671edb27db8f4868d583c8))
- **frontend:** disabled button style ([045ffbd](https://github.com/getindiekit/indiekit/commit/045ffbde4e710729826eb9b1f3f17b97d2cbf325))
- **frontend:** disabled button style ([29ae633](https://github.com/getindiekit/indiekit/commit/29ae633da2e149e957a0ac066877a0fbf3a41931))
- **frontend:** font scale at smaller sizes ([c61e7ff](https://github.com/getindiekit/indiekit/commit/c61e7ff372d6219ff0dfde88889ec3c46627775d))
- **frontend:** geo input ([daa8914](https://github.com/getindiekit/indiekit/commit/daa8914ec367747f9851d827eedd429178e03dea))
- **frontend:** increase width of thickest border ([8e6f328](https://github.com/getindiekit/indiekit/commit/8e6f32869916b58cf82d665d3113dd65fbd53fac))
- **frontend:** input group ([c4af53d](https://github.com/getindiekit/indiekit/commit/c4af53db1842a0d976c7ec0adfc664149e085eb2))
- **frontend:** open option for details component ([b998fb2](https://github.com/getindiekit/indiekit/commit/b998fb2976b147c8e8ae18c62610dc8f0cecefbf))
- **frontend:** pass attributes to input fields ([efb75df](https://github.com/getindiekit/indiekit/commit/efb75df396266354f8f27cabdb26ce5701ada08e))
- **frontend:** remove border around readonly inputs ([cafbe46](https://github.com/getindiekit/indiekit/commit/cafbe46032a3b6c1c69fde996003889266ccb71e))
- **frontend:** style pre similar to blockquote ([a0ef8fc](https://github.com/getindiekit/indiekit/commit/a0ef8fc4dae3fc2af154fba2662dd98bc91bf315))

# [1.0.0-beta.0](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.18...v1.0.0-beta.0) (2022-12-17)

### Bug Fixes

- **frontend:** clearer focused input state ([882ed45](https://github.com/getindiekit/indiekit/commit/882ed4501a2465c546102727d7f7f0ceb867bd36))
- **frontend:** error summary inline size ([330b8f5](https://github.com/getindiekit/indiekit/commit/330b8f55f5f1ab14f8f2c3b2b18ff0080e07b68d))
- **frontend:** fieldset spacing ([31764b3](https://github.com/getindiekit/indiekit/commit/31764b3b11bd4831930c6c08e9fa56fc5a5a2dee))
- **frontend:** height of token input ([4189f10](https://github.com/getindiekit/indiekit/commit/4189f1004dd2f81a77f4a549558cd3d21c23771a))
- **frontend:** icon alignment ([00906d7](https://github.com/getindiekit/indiekit/commit/00906d767fb3e90f4b2e39f9f52aeb092b07dcb8))
- **frontend:** main container padding in minimal ui ([09cab79](https://github.com/getindiekit/indiekit/commit/09cab7907fe3a20ffb29fb61f36f411a7e8947a8))
- **frontend:** still trying to figure out field(set) spacing ([e74d51c](https://github.com/getindiekit/indiekit/commit/e74d51cc8a4412870d7d98a0228f788c4fe2be0a))
- **frontend:** text wrapping in summary values ([cbe3dc9](https://github.com/getindiekit/indiekit/commit/cbe3dc9ce086fc57aa8da9a2e6f042722448562c))
- **frontend:** token input background colour on dark scheme ([e9a62a2](https://github.com/getindiekit/indiekit/commit/e9a62a229466283a1c4064db722c74386e87d5f9))
- **frontend:** warning text flow spacing override ([3fff223](https://github.com/getindiekit/indiekit/commit/3fff2237c8114f88053162ef4386a8da3dbf3ba2))

### Features

- **frontend:** allow prose font to be overridden ([c6d3dc1](https://github.com/getindiekit/indiekit/commit/c6d3dc13ee68c80944b3a2fcaff7061a53aa5586))
- **frontend:** conditional checkboxes (markup and style) ([7581f27](https://github.com/getindiekit/indiekit/commit/7581f272108dfcefbf0dadf5524f17a6ea7b6de9))
- **frontend:** conditional radios (markup and style) ([9ce64ce](https://github.com/getindiekit/indiekit/commit/9ce64ce0d4bc740e089e2c9923d3bc828cb2b06a))
- **frontend:** imageUrl filter ([4a92c83](https://github.com/getindiekit/indiekit/commit/4a92c83146efba675c946c6d943098580b8761a5))
- **frontend:** includes filter ([f2c8444](https://github.com/getindiekit/indiekit/commit/f2c8444939830b869959a3ed57e0e5a6bd30ca8e))
- **frontend:** increase maximum container size ([9587b0c](https://github.com/getindiekit/indiekit/commit/9587b0c976d073e7f9f251c8fe40bb54a9720541))
- **frontend:** lazy loading for card images ([9d87488](https://github.com/getindiekit/indiekit/commit/9d874886cd7468c1902f196a9bc4536a6b56d47c))
- **frontend:** small button variant ([18c7da9](https://github.com/getindiekit/indiekit/commit/18c7da90c5f94311c72fcdaeb02a64982693ce00))
- **frontend:** syndicate icon ([307fe0c](https://github.com/getindiekit/indiekit/commit/307fe0ca5bdaf5b84a129c5aa9ecf3261ab69e20))
- **frontend:** tweak design of default plug-in icon ([84828ef](https://github.com/getindiekit/indiekit/commit/84828efcb25b327f8b3ba4ce8f1b4effb2889e24))
- **frontend:** tweak design of not-found image ([2153f71](https://github.com/getindiekit/indiekit/commit/2153f7176e568c7a898098ab692185a5a98e4378))
- **frontend:** use prose for card meta ([b59271f](https://github.com/getindiekit/indiekit/commit/b59271f72c4b52f7f8aa909b3aac2511692e282b))
- update locale catalogs ([ff4fecd](https://github.com/getindiekit/indiekit/commit/ff4fecdd200aa6cd7839475a5050426cd60f1b2f))

# [1.0.0-alpha.18](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.17...v1.0.0-alpha.18) (2022-12-14)

### Bug Fixes

- **endpoint-posts:** use deleted (not post-status) property to indicate deleted posts ([af1d108](https://github.com/getindiekit/indiekit/commit/af1d10875c9eca3d800ba75bf938021514196332))
- **endpoint-share:** don’t remove preview values on page load ([4faaa6a](https://github.com/getindiekit/indiekit/commit/4faaa6aeaf4fd8dbe09e1dab502c39bd80e74237))
- **frontend:** add outline to offset badge ([b2cb3c2](https://github.com/getindiekit/indiekit/commit/b2cb3c20903082484659fedd425c8fe00e82cd3b))
- **frontend:** badge component style refinement ([35100ba](https://github.com/getindiekit/indiekit/commit/35100ba7d0efee77560901d9a64d7a855408fc22))
- **frontend:** base style for textarea ([8adac07](https://github.com/getindiekit/indiekit/commit/8adac07eae200984069c8faa88abfb72b78624f1))
- **frontend:** check for actions in summary row ([d339ad1](https://github.com/getindiekit/indiekit/commit/d339ad167a39db6fee44ab3d635f2acf488c1df0))
- **frontend:** correct errorMessage options ([cd0c4f4](https://github.com/getindiekit/indiekit/commit/cd0c4f44c188f5fca1afda1025b5a83451c58ece))
- **frontend:** define font for button, allowing override ([89629b6](https://github.com/getindiekit/indiekit/commit/89629b6136be639ece5eb39d6126cc2d87a0f23c))
- **frontend:** define font for inputs ([5f9ffd5](https://github.com/getindiekit/indiekit/commit/5f9ffd5e772dcb843ffff19bc208b5c5f21c9e46))
- **frontend:** ensure focus ring stays above other content ([9c87d31](https://github.com/getindiekit/indiekit/commit/9c87d31fce9b940bf59de9a82b323e35e1a8530f))
- **frontend:** limit heading line length ([99897ba](https://github.com/getindiekit/indiekit/commit/99897bada30235b3b2b5493b8901095589039d8e))
- **frontend:** main container spacing ([6ed14dc](https://github.com/getindiekit/indiekit/commit/6ed14dc3560b23317f902c81f28c192f5b9d1bf1))
- **frontend:** offset badge colour ([697ee7c](https://github.com/getindiekit/indiekit/commit/697ee7ca45c632dfecb81f5572bf6493d2020145))
- **frontend:** only list actions with text ([2ddcbbc](https://github.com/getindiekit/indiekit/commit/2ddcbbc9ebb7a080631ad08b1de9f10f7b1df202))
- **frontend:** remove field spacing after visually hidden elements ([8442e67](https://github.com/getindiekit/indiekit/commit/8442e67b1889e34c4de2d972f5dcd0b5b697a43a))
- **frontend:** smaller description excerpt on card ([d0fdb24](https://github.com/getindiekit/indiekit/commit/d0fdb249028731f81f886f4d49374a60a3c7c8ca))

### Features

- **endpoint-posts:** display post status ([facc6ce](https://github.com/getindiekit/indiekit/commit/facc6cecff8973bef138986d134154f141de64bf))
- **frontend:** add block outside of fieldset, add form block ([602caa0](https://github.com/getindiekit/indiekit/commit/602caa0b1da637576a801b31f17811abbfbe56e9))
- **frontend:** add undelete icon ([c88daa4](https://github.com/getindiekit/indiekit/commit/c88daa4816011d71f9595e2c76ca7af56db2c76b))
- **frontend:** allow label to be a page heading ([cc2a942](https://github.com/getindiekit/indiekit/commit/cc2a942fa04413ff2df3b4407835d8ab8924b94d))
- **frontend:** badge component ([7666d5f](https://github.com/getindiekit/indiekit/commit/7666d5f9ffc38b90e70352fa65e264864fc0aed6))
- **frontend:** better display of code values in summary rows ([903d2b4](https://github.com/getindiekit/indiekit/commit/903d2b4d0862b2122a21984529d7e90983e07025))
- **frontend:** button-group style ([340edb8](https://github.com/getindiekit/indiekit/commit/340edb8c25c4c62fec8b7db0fae8a31a94dc9c39))
- **frontend:** card component ([f3ebbf8](https://github.com/getindiekit/indiekit/commit/f3ebbf85f7b9a29d5b03c427cb83fad72e54fa20))
- **frontend:** createPost icon ([7eaf867](https://github.com/getindiekit/indiekit/commit/7eaf867688cec9142b8d8a937a021288d269faa7))
- **frontend:** declarative colour and size properties on badge component ([10529a9](https://github.com/getindiekit/indiekit/commit/10529a9cc7cb4b1879070269b20d88c089556386))
- **frontend:** define colour to use on focus ([c8bc279](https://github.com/getindiekit/indiekit/commit/c8bc279c57d0b9f6c456413525307f3aa2577739))
- **frontend:** delete file list component ([f0c666e](https://github.com/getindiekit/indiekit/commit/f0c666e2fcb10c67300d3b305c9300b8615bd155))
- **frontend:** details component ([981cf18](https://github.com/getindiekit/indiekit/commit/981cf18d3da5e094aab53c19c4dbc168811399e1))
- **frontend:** excerpt filter ([93134ff](https://github.com/getindiekit/indiekit/commit/93134ff6133928c87108d32cf7299231dfc797c6))
- **frontend:** header navigation styles ([ff73d89](https://github.com/getindiekit/indiekit/commit/ff73d891c80a7737d6dce62d3502ee6de5abb725))
- **frontend:** review accessibility and design of notification component ([0e4dff1](https://github.com/getindiekit/indiekit/commit/0e4dff15137f83a7a06e59a1315e1bc0f5480f5c))
- **frontend:** style for current navigation item ([7ccaa09](https://github.com/getindiekit/indiekit/commit/7ccaa09dfa88efeeb6059c8425bf4b2c79a97390))
- **frontend:** token input ([b9a58a6](https://github.com/getindiekit/indiekit/commit/b9a58a6259db61c2313f15718245c99527e2f721))
- **frontend:** updatePost icon ([f78190a](https://github.com/getindiekit/indiekit/commit/f78190ad36b37101c679f957fe1cb1b84782d62b))
- **frontend:** use mona sans ([0c4a64d](https://github.com/getindiekit/indiekit/commit/0c4a64dc21b874de134dfdb45e87f76c315a3175))
- **frontend:** widont filter ([675f945](https://github.com/getindiekit/indiekit/commit/675f945eea9ec638318db3ab39e21dc4b7600fbe))

# [1.0.0-alpha.17](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.16...v1.0.0-alpha.17) (2022-12-07)

### Bug Fixes

- **frontend:** back link default text ([3fd8626](https://github.com/getindiekit/indiekit/commit/3fd8626619ff09271689f58ba866048fdb0d82d5))
- **frontend:** consistent anchor styling ([a643aac](https://github.com/getindiekit/indiekit/commit/a643aac38f0560eb2d78e70e4f218b56fd4ffe4e))
- **frontend:** enable overflow wrap within hint component ([af08ab8](https://github.com/getindiekit/indiekit/commit/af08ab8cfeb673c90afa75968bf76c7e6e6c443d))
- **frontend:** fieldset spacing ([642982d](https://github.com/getindiekit/indiekit/commit/642982d9eb75bd47c7324de6a0ee3a7ba8e14ac0))
- **frontend:** footer items alignment ([b7e2893](https://github.com/getindiekit/indiekit/commit/b7e28932672a7a8ae6cf77c0552cfc449ab6763b))
- **frontend:** increase error contrast ([5a69113](https://github.com/getindiekit/indiekit/commit/5a69113d5c984084299ba359dc5c19fa7e33b9e6))
- **frontend:** only adjust position of svg icons ([796be05](https://github.com/getindiekit/indiekit/commit/796be059f71d13519a639c27fdc600be6616bba6))
- **frontend:** revisit field and fieldset set flow scope ([d3f01db](https://github.com/getindiekit/indiekit/commit/d3f01dbd908aac58e2ead7ea081c5b2ae9ba59bd))
- **frontend:** text wrapping in summary key ([07fa951](https://github.com/getindiekit/indiekit/commit/07fa9514089720d0a59e6aa9c81e3752d95ed618))
- **frontend:** wrapping of code in summary lists ([79426c3](https://github.com/getindiekit/indiekit/commit/79426c386e79117cabe1446a7a4c73c673880c4f))

### Features

- **endpoint-media:** remove path components from source query response ([d8ae9cb](https://github.com/getindiekit/indiekit/commit/d8ae9cb3f478732134ef46798cdc2149f5f145e9))
- **fronted:** allow card grid component to accept more media types and include a published date ([ea3f2bc](https://github.com/getindiekit/indiekit/commit/ea3f2bc223a06fcca41973a6d9b0bb807e198757))
- **frontend:** actions component ([17a15b4](https://github.com/getindiekit/indiekit/commit/17a15b412eb74f329f30669245fb2faf7d88d2f0))
- **frontend:** additional button component styles ([a2236a3](https://github.com/getindiekit/indiekit/commit/a2236a3f8b949c2da99791f2d73566ca90e3a60c))
- **frontend:** back link component ([5f4ed1d](https://github.com/getindiekit/indiekit/commit/5f4ed1db73dbbaa37d24cbde0b25c2d06e822e98))
- **frontend:** delete icon ([4570dec](https://github.com/getindiekit/indiekit/commit/4570dec4f91c3537172bdd89d6609f5f68411d22))
- **frontend:** deleted file style ([98a5778](https://github.com/getindiekit/indiekit/commit/98a5778ba140419059bd3c7dadb40f9b33584594))
- **frontend:** enforce line measure upon flow content ([ab1cab0](https://github.com/getindiekit/indiekit/commit/ab1cab000672c27bf6764496c8330c72afaa8f32))
- **frontend:** remove file grid component ([a45cb8a](https://github.com/getindiekit/indiekit/commit/a45cb8a4b38d6cd7fd0270f7b3b373c0165d9914))
- **frontend:** skip link component ([3e33881](https://github.com/getindiekit/indiekit/commit/3e338819b821ba28778aad6c7c15459e4ddfcf51))
- **frontend:** warning button style ([b0463f0](https://github.com/getindiekit/indiekit/commit/b0463f019da6e467ed6a8ed098f171869ebd54b9))
- **frontend:** widget component ([4de91b7](https://github.com/getindiekit/indiekit/commit/4de91b7c4b563866c5a155b5e90641dc59c666f0))
- **indiekit:** remove json feed ([533a524](https://github.com/getindiekit/indiekit/commit/533a524f7883e031b4c976d379a5cc96695ddad4))
- **indiekit:** split homepage from server status ([f4782db](https://github.com/getindiekit/indiekit/commit/f4782db19ef1245ca4c1f7f879783482e2b27f80))

# [1.0.0-alpha.16](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.15...v1.0.0-alpha.16) (2022-12-02)

### Bug Fixes

- **frontend:** background colour for client icon ([612f30a](https://github.com/getindiekit/indiekit/commit/612f30adaadbab403960dff04061cb554da617e8))
- **frontend:** dark mode ([5b488b2](https://github.com/getindiekit/indiekit/commit/5b488b2ffde65fe2fc9a4662e7d17c5e1f651733))
- **frontend:** don’t set theme-colour ([ae28807](https://github.com/getindiekit/indiekit/commit/ae28807f407d8e06ef374236362cb9b27077c093))
- **frontend:** error appearance with minimal ui ([a958b04](https://github.com/getindiekit/indiekit/commit/a958b040151a6137380ce6501c009270feb7a5ab))
- **frontend:** fieldset and field classes ([0837a7b](https://github.com/getindiekit/indiekit/commit/0837a7b3e2039a1184f39fd5cb7a2bd1660688d4))
- **frontend:** increase space below legend in nested fieldsets ([2c04dd2](https://github.com/getindiekit/indiekit/commit/2c04dd2aa5b2d2c4a764f2f754e16f043a407a93))
- **frontend:** notification anchor style ([c1544ff](https://github.com/getindiekit/indiekit/commit/c1544fff47009ff72a9f89c99e9f15b913a68436))
- **frontend:** rendering of line breaks in preview ([6332d83](https://github.com/getindiekit/indiekit/commit/6332d839f811719734ea649a44c168996506a473))
- **frontend:** summary row wrapping ([672554c](https://github.com/getindiekit/indiekit/commit/672554c5ccea01dbd4d6ba6eb744035bd56fa380))
- **frontend:** tweak adjusted height of textarea ([8789268](https://github.com/getindiekit/indiekit/commit/878926873935776fb2fddb9d5a9c9342896402ba))

### Features

- **frontend:** card grid component ([df4b0e4](https://github.com/getindiekit/indiekit/commit/df4b0e4a8c1c13ea50c650d5380c695bd1040f36))
- **frontend:** custom icon properties ([7f5ee2a](https://github.com/getindiekit/indiekit/commit/7f5ee2aa84f525c2c889b585a5f25614186b437a))
- **frontend:** heading component ([11aee2d](https://github.com/getindiekit/indiekit/commit/11aee2df2f1fd9410f83cf9df5aa9999bf797479))
- **frontend:** logo component ([19a9ee8](https://github.com/getindiekit/indiekit/commit/19a9ee8b2241ff1d7ae3feb998f65a3a070eab27))
- **frontend:** navigation component ([112c85b](https://github.com/getindiekit/indiekit/commit/112c85b09be262db29a83fed2e6700f4cdc662ac))
- **frontend:** prose component ([b99e8f4](https://github.com/getindiekit/indiekit/commit/b99e8f42611c21e8d397bfc823553ea0ad4bdafa))
- **frontend:** section component ([68835ff](https://github.com/getindiekit/indiekit/commit/68835ffa3398134635179ad231c07200fb2c61a2))
- **frontend:** slugify filter ([230bdb8](https://github.com/getindiekit/indiekit/commit/230bdb812b5deb945d90af9dbccf34cb77f393de))
- **frontend:** themed touch icon ([80924c5](https://github.com/getindiekit/indiekit/commit/80924c5b3f0914f8dd97f1cc5ab8c327e1f89814))
- **frontend:** wrap client url on authorize component ([d70156a](https://github.com/getindiekit/indiekit/commit/d70156ac2c2b42b21fb8c641c04efe572768dc7d))
- **indekit:** feeds ([be582d2](https://github.com/getindiekit/indiekit/commit/be582d219c803216a23a42980be7e2a2c2b4b8a5))

# [1.0.0-alpha.13](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.12...v1.0.0-alpha.13) (2022-11-23)

### Bug Fixes

- **frontend:** consistent monospace font size ([3973b43](https://github.com/getindiekit/indiekit/commit/3973b43238d0e290f3b3f497afc7a916d5a2799d))
- **frontend:** prevent readonly textareas showing resize ([ad81038](https://github.com/getindiekit/indiekit/commit/ad81038a3e5acacb3daee55f9f82595d5c73d046))

### Features

- **endpoint-authorization:** indieauth endpoint. fixes [#499](https://github.com/getindiekit/indiekit/issues/499) ([b58bcce](https://github.com/getindiekit/indiekit/commit/b58bcce678b12a9cf77d4272fac981125ccdc314))
- **frontend:** add checkboxes component ([ee22ee0](https://github.com/getindiekit/indiekit/commit/ee22ee04c74c95aba274553af7504ec1569416fb))
- **frontend:** add checkboxes component ([f9c3add](https://github.com/getindiekit/indiekit/commit/f9c3add1bbf2b27bf5eed9cb6332b079b4814cb4))
- **frontend:** add friendly url filter ([a1f9a3b](https://github.com/getindiekit/indiekit/commit/a1f9a3b1d49f13d4d52d3d3a1a1efde64e93768a))
- **frontend:** add radios component ([a700614](https://github.com/getindiekit/indiekit/commit/a7006148734276ea0e227c5a2cef10fed9a2b3ba))
- **frontend:** adjust height of textarea based on content ([c618d72](https://github.com/getindiekit/indiekit/commit/c618d72ab545d6660bc1491c26091a1ef5e55c61))
- **frontend:** consolidate login and minimal app layouts ([045ff3b](https://github.com/getindiekit/indiekit/commit/045ff3b852aa5c3db542080d41655fc4b514c1f8))
- **frontend:** make hint component available to all layouts ([ab320a0](https://github.com/getindiekit/indiekit/commit/ab320a040a9e5f7183b7b271e6d1764a1fe53bb0))
- **frontend:** remove base styles for del and ins elements ([b2fa41f](https://github.com/getindiekit/indiekit/commit/b2fa41f1ea3cc2d1eae57a208b322bcc67076efb))
- **frontend:** smarter classes global ([b1efbae](https://github.com/getindiekit/indiekit/commit/b1efbae0896348a542f1de8ea8d6932619a41414))
- **frontend:** smarter summaryRows global ([a9f6da5](https://github.com/getindiekit/indiekit/commit/a9f6da588f7899c839c6ba30e0fdde6e6bc98010))
- **frontend:** support datetime-local input type ([3fe8e16](https://github.com/getindiekit/indiekit/commit/3fe8e163e475396fe5dc6621e49bc9d036a01572))
- **frontend:** use minimal layout for error pages ([5d9a02a](https://github.com/getindiekit/indiekit/commit/5d9a02a6efc6ca565fdd23e92506930ce13b498d))
- **frontend:** warning text component ([ecbf139](https://github.com/getindiekit/indiekit/commit/ecbf1396646adb389296432b0299556874e84b6e))
- **frontend:** wrap urls in hint text component ([0b72d68](https://github.com/getindiekit/indiekit/commit/0b72d68654251af155718ef9b35d41a6454e2529))

# [1.0.0-alpha.12](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.11...v1.0.0-alpha.12) (2022-07-15)

### Features

- **frontend:** refactor language filters ([0d3363c](https://github.com/getindiekit/indiekit/commit/0d3363cea018d075dd08c46a791cd182821087c6))

# [1.0.0-alpha.11](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.10...v1.0.0-alpha.11) (2022-07-12)

### Bug Fixes

- **frontend:** include scripts folder in package ([06f6d0c](https://github.com/getindiekit/indiekit/commit/06f6d0c12f822caa58022231987446c831780655))

# [1.0.0-alpha.9](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.8...v1.0.0-alpha.9) (2022-07-12)

### Features

- add Polish localisation from Arookei The Wolf ([5432ddd](https://github.com/getindiekit/indiekit/commit/5432ddd6a2095e7f4fc09ec8517cee8bffdf17a2))
- add Serbian localisation from Anđela Radojlović ([ab54ef7](https://github.com/getindiekit/indiekit/commit/ab54ef74a07f3c7c35aed4959b3addb3f3330fbf))
- **frontend:** add error layout ([ac60358](https://github.com/getindiekit/indiekit/commit/ac60358c958a1e99eaa247ff6177c1e3d6255145))
- **frontend:** add error summary focus behaviours ([6b25104](https://github.com/getindiekit/indiekit/commit/6b25104d44f05329424732f4d220d3e7f439326b))
- **frontend:** add localised title to notifications ([101a416](https://github.com/getindiekit/indiekit/commit/101a41672399056f062d7fb4ef075d505df1fb09))
- **frontend:** component localisations ([f039b16](https://github.com/getindiekit/indiekit/commit/f039b16acde027be7542a356ada2f9ced4c66176))
- **frontend:** include publication me value in application head ([477ca4e](https://github.com/getindiekit/indiekit/commit/477ca4e949e8ee5c2dcb045dc58551d679a9b9be))
- **frontend:** link error message if uri given ([732156e](https://github.com/getindiekit/indiekit/commit/732156ed5b59cf3973ac2e1869908527b1731a07))
- **frontend:** support showing error uri ([d2c6db0](https://github.com/getindiekit/indiekit/commit/d2c6db06c85cb402baa649cc10506477bc511ef5))
- **frontend:** use stimulus to enhance components ([b9d05da](https://github.com/getindiekit/indiekit/commit/b9d05da4ef28856546e71062e85161b620958604))
- link notification text if error_uri given ([4506821](https://github.com/getindiekit/indiekit/commit/4506821ab3174a629e4470601ef5090b583feb14))

# [1.0.0-alpha.8](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.7...v1.0.0-alpha.8) (2022-06-17)

### Features

- **frontend:** include publication endpoints in application head ([9bc06c5](https://github.com/getindiekit/indiekit/commit/9bc06c53409ded273dd96574bcd247fcf7a30b9f))

# [1.0.0-alpha.7](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.6...v1.0.0-alpha.7) (2022-06-17)

**Note:** Version bump only for package @indiekit/frontend

# [1.0.0-alpha.6](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.5...v1.0.0-alpha.6) (2022-06-14)

### Bug Fixes

- **frontend:** prevent focus ring from being hidden ([ba349ac](https://github.com/getindiekit/indiekit/commit/ba349ac1476caa8d58f0e52abb112c20544ba049))

### Features

- **endpoint-media:** query configured media endpoint api ([ad8069d](https://github.com/getindiekit/indiekit/commit/ad8069d93a69a69985369ded8f4447217d438ca7))
- **frontend:** add secondary button style ([b6ee4fd](https://github.com/getindiekit/indiekit/commit/b6ee4fd70c5b4ed0951df1da3d212f14ec7adb74))

# [1.0.0-alpha.5](https://github.com/getindiekit/indiekit/compare/v1.0.0-alpha.4...v1.0.0-alpha.5) (2022-06-08)

### Bug Fixes

- correct file paths when views have a query string ([1457773](https://github.com/getindiekit/indiekit/commit/14577736648d7800a0592b31f0c66034502f968a))
- **frontend:** don’t invert shadow colour in dark mode ([9a9fd25](https://github.com/getindiekit/indiekit/commit/9a9fd25f259442687ce98395fdfb0b6ee1e4ecc5))

### Features

- **frontend:** add styles for file input ([df0fe69](https://github.com/getindiekit/indiekit/commit/df0fe697ea0a40a75fe418ae029628d9e91df020))
- localise pagination component ([533022f](https://github.com/getindiekit/indiekit/commit/533022f8b21a8138366549faba4d8036c0f02283))
- require node.js v18 ([a7408db](https://github.com/getindiekit/indiekit/commit/a7408db7c3430cf51b76e793c5718245a7cae03c))

# [1.0.0-alpha.0](https://github.com/getindiekit/indiekit/compare/v0.3.0...v1.0.0-alpha.0) (2022-05-20)

### Bug Fixes

- **frontend:** ensure app logo can be parsed ([fd315a5](https://github.com/getindiekit/indiekit/commit/fd315a59b65bafbc59e345acfffa6149dc337ec3))
- **frontend:** ensure icon size scales with text ([8b7c785](https://github.com/getindiekit/indiekit/commit/8b7c7856a2aa29e27c5c531f1db4ba350b7e823e))
- **frontend:** main padding on login layout ([0c29310](https://github.com/getindiekit/indiekit/commit/0c2931023605d50984d19153a76adea8bae7d585))
- **frontend:** missing border-radius on login form ([61d3d8a](https://github.com/getindiekit/indiekit/commit/61d3d8a248a7a717d11bd8e5eeef49adaea9c681))
- **frontend:** summary value content spacing ([a86ffc2](https://github.com/getindiekit/indiekit/commit/a86ffc26dd69afd349f93a2ded2ab8d738f142aa))

### Features

- add and update plug-in icons ([56f5cf4](https://github.com/getindiekit/indiekit/commit/56f5cf46d741b96a0b3a4a3a2d47af419637fead))
- **endpoint-token:** token endpoint ([e8fbb4c](https://github.com/getindiekit/indiekit/commit/e8fbb4cf4a25dc5c1658e28188202568e5d35e12))
- **frontend:** file grid component ([aded86b](https://github.com/getindiekit/indiekit/commit/aded86b00743a8dd742fa625cc837b73fdea8e20))
- **frontend:** file list component ([0672ce6](https://github.com/getindiekit/indiekit/commit/0672ce62642becc5c3de8bc852322aa3675145a6))
- **frontend:** global to generate pagination data ([30b6d7c](https://github.com/getindiekit/indiekit/commit/30b6d7ca7a79d8252853a1a9ed9c08ca18ddbc21))
- **frontend:** pagination component ([683b559](https://github.com/getindiekit/indiekit/commit/683b55947fcdbc32b7bd9197ee4285d39e987c5d))
- **frontend:** revert to using es modules ([976e82c](https://github.com/getindiekit/indiekit/commit/976e82cdebf680cb994d814b951d223781e2ca40))
- **frontend:** support custom media constraints ([4dfd302](https://github.com/getindiekit/indiekit/commit/4dfd3026415ff2af9906bc9993453aa35e147409))

# [0.3.0](https://github.com/getindiekit/indiekit/compare/v0.2.0...v0.3.0) (2022-02-06)

### Bug Fixes

- **frontend:** fix size of footer logo ([6b9b9ec](https://github.com/getindiekit/indiekit/commit/6b9b9ec4487e02b5539910b074febc018555d857))
- **frontend:** use text colour for summary values ([42b7caf](https://github.com/getindiekit/indiekit/commit/42b7cafe701274123cce7a8066433e92394614d2))
- improve appearance of post and syndication target icons ([0fe768e](https://github.com/getindiekit/indiekit/commit/0fe768ee0fd79421bb05ad3edae0c1931061abb0))
- make it easier to see and copy access token ([7f381b5](https://github.com/getindiekit/indiekit/commit/7f381b571e774b14f6a95a4b7fe8c27feab57a81))

### Features

- **frontend:** add absoluteUrl filter ([dcc0616](https://github.com/getindiekit/indiekit/commit/dcc061631953d96f689a9f3a283e09c5885694f7))

# [0.2.0](https://github.com/getindiekit/indiekit/compare/v0.1.4...v0.2.0) (2021-12-19)

### Bug Fixes

- **frontend:** tweak styles for documentation site ([59f65bc](https://github.com/getindiekit/indiekit/commit/59f65bc499fd48a8d23add34c32cd7880d36cd9b))

## [0.1.4](https://github.com/getindiekit/indiekit/compare/v0.1.3...v0.1.4) (2021-08-01)

**Note:** Version bump only for package @indiekit/frontend

## [0.1.3](https://github.com/getindiekit/indiekit/compare/v0.1.2...v0.1.3) (2021-06-14)

**Note:** Version bump only for package @indiekit/frontend

## [0.1.1](https://github.com/getindiekit/indiekit/compare/v0.1.0...v0.1.1) (2021-05-16)

**Note:** Version bump only for package @indiekit/frontend

# [0.1.0](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.23...v0.1.0) (2021-03-15)

### Features

- **frontend:** support heading anchors and definition lists in Markdown ([dab1a2e](https://github.com/getindiekit/indiekit/commit/dab1a2edee4fbf7e9dc6b8c7543965a9a63a43d2))

# [0.1.0-alpha.23](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.22...v0.1.0-alpha.23) (2021-02-19)

### Bug Fixes

- disable watch for nunjucks templates to stop chokidar dependency errors ([b29e9e2](https://github.com/getindiekit/indiekit/commit/b29e9e2e6ed949ab4659bf631ff6b5577232504a))

# [0.1.0-alpha.22](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.21...v0.1.0-alpha.22) (2021-02-19)

**Note:** Version bump only for package @indiekit/frontend

# [0.1.0-alpha.21](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.20...v0.1.0-alpha.21) (2021-02-01)

### Features

- **frontend:** show ’Error:’ prefix for validated page title ([f9622b6](https://github.com/getindiekit/indiekit/commit/f9622b69ad5f57bef2742d0c51d5b23667b3b815))
- **frontend:** updated markup for error message ([22a7f5d](https://github.com/getindiekit/indiekit/commit/22a7f5d76d26ac3cdc2f97b82bd824d575011625))
- abstract `summaryRow` filter for post and file views ([f32e28c](https://github.com/getindiekit/indiekit/commit/f32e28ce2640c6c3319276bbfbb077220a0e4b9e))

# [0.1.0-alpha.18](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.17...v0.1.0-alpha.18) (2021-01-01)

**Note:** Version bump only for package @indiekit/frontend

# [0.1.0-alpha.15](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.14...v0.1.0-alpha.15) (2020-12-28)

**Note:** Version bump only for package @indiekit/frontend

# [0.1.0-alpha.14](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.13...v0.1.0-alpha.14) (2020-11-16)

**Note:** Version bump only for package @indiekit/frontend

# [0.1.0-alpha.12](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.10...v0.1.0-alpha.12) (2020-10-29)

### Features

- authenticate syndication requests via token query ([b3d4f0c](https://github.com/getindiekit/indiekit/commit/b3d4f0cd0496e5edff9958a3e0166d840830d547))
- **frontend:** use commonjs modules for compatibility ([cec14bb](https://github.com/getindiekit/indiekit/commit/cec14bb31850814073faf9b99e08354527f6ac50))

# [0.1.0-alpha.11](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.10...v0.1.0-alpha.11) (2020-10-12)

### Features

- **frontend:** use commonjs modules for compatibility ([cec14bb](https://github.com/getindiekit/indiekit/commit/cec14bb31850814073faf9b99e08354527f6ac50))

# [0.1.0-alpha.10](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.9...v0.1.0-alpha.10) (2020-10-03)

### Features

- configurable colour scheme ([7be2ba8](https://github.com/getindiekit/indiekit/commit/7be2ba8d103cc63469c98b242ebda029f78b723a))

# [0.1.0-alpha.9](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.8...v0.1.0-alpha.9) (2020-09-28)

### Bug Fixes

- **frontend:** unclosed div element ([a515c65](https://github.com/getindiekit/indiekit/commit/a515c651483e8c8b8129d28a338b24d095876ab9))

# [0.1.0-alpha.8](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.7...v0.1.0-alpha.8) (2020-09-20)

### Bug Fixes

- locale used and shown on status page ([30ba27d](https://github.com/getindiekit/indiekit/commit/30ba27d8cb215e703078b1fe90600962d4ffbcd5))
- make error summary title localisable ([aea81a4](https://github.com/getindiekit/indiekit/commit/aea81a47b658cdf42a3ad409ca2e2548925e2ee5))

# [0.1.0-alpha.6](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.4...v0.1.0-alpha.6) (2020-09-18)

### Bug Fixes

- **frontend:** banner text legibility with dark color scheme ([4995ba3](https://github.com/getindiekit/indiekit/commit/4995ba39d4c1dd105f7bfa0782a7a71329812f24))
- **frontend:** ensure u-logo can be parsed. fixes [#275](https://github.com/getindiekit/indiekit/issues/275) ([6f3f45e](https://github.com/getindiekit/indiekit/commit/6f3f45e05ddf191c5d4c57482b085cc6ff5912b9))

### Features

- remove hosted documentation ([18edd86](https://github.com/getindiekit/indiekit/commit/18edd865f12fc146b8767772002d8e0b7cba20ba))

# [0.1.0-alpha.5](https://github.com/getindiekit/indiekit/compare/v0.1.0-alpha.4...v0.1.0-alpha.5) (2020-09-06)

**Note:** Version bump only for package @indiekit/frontend
