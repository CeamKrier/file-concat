# Changelog

## [2.17.1](https://github.com/CeamKrier/file-concat/compare/v2.17.0...v2.17.1) (2026-12-07)

### Bug Fixes

* **core:** read Office packages with late or Windows-style ZIP entries ([4e76f84](https://github.com/CeamKrier/file-concat/commit/4e76f84dbe4260fb9ab747119149610132e00093))
* **web:** let people choose when to read scanned pages ([7234a7e](https://github.com/CeamKrier/file-concat/commit/7234a7ee8927be68bff67f56f4a359996214e461))
* **web:** name the photos the PDF leaves out ([069eef8](https://github.com/CeamKrier/file-concat/commit/069eef8ef10447da107dc64471e4f5edcf2c487e))
* **web:** preserve unread pages after partial PDF recognition ([92f0c28](https://github.com/CeamKrier/file-concat/commit/92f0c2830974cb80091c99b9e20eeaede2eea55c))

## [2.17.0](https://github.com/CeamKrier/file-concat/compare/v2.16.0...v2.17.0) (2026-11-25)

### Features

* **web:** give a drop of images one PDF, a page each ([94c3c88](https://github.com/CeamKrier/file-concat/commit/94c3c88858f84a62e16a743053c08979221620a0))
* **web:** lead the screenshots page with one PDF ([d4f02de](https://github.com/CeamKrier/file-concat/commit/d4f02dede2b601b3230a10cd588b2fe687d25a05))

### Bug Fixes

* **web:** name the files recognition read nothing from ([feebf14](https://github.com/CeamKrier/file-concat/commit/feebf140f70c0246fbaa34e07ca287c7790d26e6))

## [2.16.0](https://github.com/CeamKrier/file-concat/compare/v2.15.1...v2.16.0) (2026-11-20)

### Features

* **web:** offer Buy Me a Coffee on the result card after an export ([90d9278](https://github.com/CeamKrier/file-concat/commit/90d9278cacde53a68f7356c8114f49a5aa495b71))

## [2.15.1](https://github.com/CeamKrier/file-concat/compare/v2.15.0...v2.15.1) (2026-11-17)

### Bug Fixes

* **web:** say the count uses OpenAI's tokenizer and chat boxes cap pastes ([045bf44](https://github.com/CeamKrier/file-concat/commit/045bf44f4ba08ef32ca3bcd6f6a3c71a1f5b1d10))

## [2.15.0](https://github.com/CeamKrier/file-concat/compare/v2.14.0...v2.15.0) (2026-11-17)

### Features

* **web:** drop files onto the result screen to add them ([652f9b2](https://github.com/CeamKrier/file-concat/commit/652f9b212f95bc1ab9d14b11dcb3c9b50d4346ad))
* **web:** say on the two upload-limit pages what happens to photos ([dc886b0](https://github.com/CeamKrier/file-concat/commit/dc886b053647b77e47c2f6d024187f9acc74456e))

## [2.14.0](https://github.com/CeamKrier/file-concat/compare/v2.13.0...v2.14.0) (2026-11-14)

### Features

* **web:** name what refused a scan recognition could not read ([4164b7c](https://github.com/CeamKrier/file-concat/commit/4164b7cb61b77e087ea728003e95e8dada5e7f20))

### Bug Fixes

* **web:** arrow keys move the choice in segmented controls ([522e290](https://github.com/CeamKrier/file-concat/commit/522e2909fa8ba856eaa9d270db6b24c55ff965e8))
* **web:** homepage ledger no longer names the removed size cap ([171987d](https://github.com/CeamKrier/file-concat/commit/171987d30ab7c6f173003e43825e8fa76d865ab6))
* **web:** keep a plain output style through a settings migration ([bf482ea](https://github.com/CeamKrier/file-concat/commit/bf482ea1c76445f0d5ffa7ccc3a66f19a362c795))
* **web:** put the Claude limit page heading back ([ae1ed5d](https://github.com/CeamKrier/file-concat/commit/ae1ed5d2c1aa66a9c34ec7ece3c99e77bb4563d6))
* **web:** read a file dropped or picked by itself whatever its name ([4aeeb22](https://github.com/CeamKrier/file-concat/commit/4aeeb2275efabb343ce287ccd6c62e70f0660d6e))
* **web:** survive a drop past the browser's string limit ([74d7f2c](https://github.com/CeamKrier/file-concat/commit/74d7f2c9a379810d6fe2749bb2527bd0ec28f6af))

## [2.13.0](https://github.com/CeamKrier/file-concat/compare/v2.12.0...v2.13.0) (2026-11-04)

### Features

* **core:** send check detectors and masking ([d8829aa](https://github.com/CeamKrier/file-concat/commit/d8829aacfd63a3ed71e0c2250bcd0b5889a8bc24))
* **core:** send check finds emails, IBANs, SSNs and cards, and hides listed words ([638b57f](https://github.com/CeamKrier/file-concat/commit/638b57fdd223142ad4ebcf789e9468958dbd6a28))
* **web:** post on what a PDF costs Claude, limit page line and result note ([1e7c206](https://github.com/CeamKrier/file-concat/commit/1e7c2060286ea76e6d1a636fdaf26471c2dcc2b5))
* **web:** send check lists identifiers in documents and hides listed words ([2f0c404](https://github.com/CeamKrier/file-concat/commit/2f0c4048c01d8b0658a3e0afb3f5aa750315022b))
* **web:** send check lists phone numbers in documents ([fcca65b](https://github.com/CeamKrier/file-concat/commit/fcca65b2995e934f948d16a2ce48d6d67823d6ba))
* **web:** send check masks hidden words in file and folder names ([3cffaf0](https://github.com/CeamKrier/file-concat/commit/3cffaf02351390d1dc9686318a92aa490fe650cd))
* **web:** send check masks keys before export ([efddf7b](https://github.com/CeamKrier/file-concat/commit/efddf7b731b296b4576906dd306926b3fd235b30))

### Bug Fixes

* **web:** liteparse 2.18, with the table span fix now upstream ([78f0d01](https://github.com/CeamKrier/file-concat/commit/78f0d01379bb071e2d4caf5119a9275f957d4e92))

## [2.12.0](https://github.com/CeamKrier/file-concat/compare/v2.11.1...v2.12.0) (2026-11-04)

### Features

* **web:** name video and social sources ([3fbe2ad](https://github.com/CeamKrier/file-concat/commit/3fbe2adaf24442e7d56923b1ee0f5447586df7d7))

## [2.11.1](https://github.com/CeamKrier/file-concat/compare/v2.11.0...v2.11.1) (2026-11-01)

### Bug Fixes

* **core:** read office files with officeparser 8.5.0 ([c9c136e](https://github.com/CeamKrier/file-concat/commit/c9c136e519421cba448c2614b313a8d557499681))

## [2.11.0](https://github.com/CeamKrier/file-concat/compare/v2.10.3...v2.11.0) (2026-10-31)

### Features

* **web:** keep a low-confidence image reading as a guess you can include ([e017cb7](https://github.com/CeamKrier/file-concat/commit/e017cb7207eda7b22ecef2cd387ce6310da6535b))
* **web:** show the result before held scans' first pages are read ([42a1827](https://github.com/CeamKrier/file-concat/commit/42a1827892caac0e80f69f8ca0fe5a01aabc01c7))

### Bug Fixes

* **web:** reload once when a deploy leaves a tab on a stale chunk ([b1544dc](https://github.com/CeamKrier/file-concat/commit/b1544dc538d9b5d667317448a5ec7b60ab6f73a6))

## [2.10.3](https://github.com/CeamKrier/file-concat/compare/v2.10.2...v2.10.3) (2026-10-31)

### Bug Fixes

* **core:** name Java keystores instead of calling them binary files ([20fd6f1](https://github.com/CeamKrier/file-concat/commit/20fd6f1cd78ffefc9c3244affcdd8ca001077f09))
* **deps:** mediabunny 1.65.0 ([dee8c6e](https://github.com/CeamKrier/file-concat/commit/dee8c6ea2ca1ac658cf940fcbc3f813ee05626e5))
* **deps:** mp4box 2.5.0 in web and CLI ([aec3d50](https://github.com/CeamKrier/file-concat/commit/aec3d505fa849c08ded98e3c4ff52abf4d09ae75))
* **deps:** postal-mime 4.2.0 in core, CLI and web ([93095c6](https://github.com/CeamKrier/file-concat/commit/93095c6d7a741a4e5f2b85c3195ae48cbc8523a8))
* **web:** liteparse 2.17, without the PDF text its tables dropped ([aa2c0a7](https://github.com/CeamKrier/file-concat/commit/aa2c0a7042575d785caf24e8299bf5e464632a23))
* **web:** serve officeparser the pdf.js worker of its own version ([0b273db](https://github.com/CeamKrier/file-concat/commit/0b273db8c6d749a4e184870271ffe5ff7edc070c))

## [2.10.2](https://github.com/CeamKrier/file-concat/compare/v2.10.1...v2.10.2) (2026-10-29)

### Bug Fixes

* **web:** the privacy page no longer says the clipper tray holds 50 ([a247643](https://github.com/CeamKrier/file-concat/commit/a24764383d0adaade1c5d4974d68ec57a0f11396))

## [2.10.1](https://github.com/CeamKrier/file-concat/compare/v2.10.0...v2.10.1) (2026-10-28)

### Bug Fixes

* **scripts:** pull every Search Console row so zero-click leaks show ([eba264d](https://github.com/CeamKrier/file-concat/commit/eba264d875ad7ded8307258e8961946ba441ffe8))
* **web:** say Clarity sets no cookies in the EU, UK and Switzerland ([ab170dc](https://github.com/CeamKrier/file-concat/commit/ab170dc841c1fb15bb57bbebe985a23fd204eff7))

## [2.10.0](https://github.com/CeamKrier/file-concat/compare/v2.9.0...v2.10.0) (2026-10-28)

### Features

* **web:** a benchmark draws a repeated version once ([d19bc64](https://github.com/CeamKrier/file-concat/commit/d19bc646a1198d2798f2796db7b35875de42719b))
* **web:** converter pages for email, web pages, EPUB, RTF and OpenDocument ([df13368](https://github.com/CeamKrier/file-concat/commit/df133684e1b3e9f9ab978bb49f0d8385b9f12507))
* **web:** count returning visits with a coarse first-use band ([d34fa13](https://github.com/CeamKrier/file-concat/commit/d34fa13b7036da7ff4cb2e1531d150b371bd4fe6))
* **web:** keep export totals on the device and send a usage band ([aaa13b5](https://github.com/CeamKrier/file-concat/commit/aaa13b51ef811754966dc4317e1733fd38bfcc5b))

### Bug Fixes

* **web:** a speech pass cut short by Stop says it was stopped ([4b8a85a](https://github.com/CeamKrier/file-concat/commit/4b8a85afd0ba353540d80fc2db40906b8807a30c))
* **web:** image and scan screens drop the 5 MB download figure ([3283063](https://github.com/CeamKrier/file-concat/commit/3283063d7facb14fdd78d3b5d5a637712d48dd8b))
* **web:** link every converter page from the footer and the formats list ([fbd1b1b](https://github.com/CeamKrier/file-concat/commit/fbd1b1b882a22a11b7ab78514d9f0d5dbb236eeb))

## [2.9.0](https://github.com/CeamKrier/file-concat/compare/v2.8.0...v2.9.0) (2026-10-26)

### Features

* **core:** the bundle names FileConcat with its address ([015d7b8](https://github.com/CeamKrier/file-concat/commit/015d7b85118d1a1d2eead5d3941628eb83cfc3c3))
* **web:** how-tos for many screenshots and exporting a chat to Markdown ([78de1bc](https://github.com/CeamKrier/file-concat/commit/78de1bcbfe1b6c521c48cde923f55f1251451c7b))
* **web:** limit pages answer how many PDFs, repo page says .txt ([31d5bde](https://github.com/CeamKrier/file-concat/commit/31d5bde4b55d5d9cc731d7f33e9ffe1abef9ee78))
* **web:** limit pages name the cap in their search description ([dba08a9](https://github.com/CeamKrier/file-concat/commit/dba08a9b52e30f5e4f40ab90814694a9ab84a3a2))
* **web:** one reading bar for every recognition pass ([b2d1931](https://github.com/CeamKrier/file-concat/commit/b2d1931247cf1158b09f019c05016d529ade1da9))
* **web:** PDF to text answers whether ChatGPT and Claude read scans ([af69b2f](https://github.com/CeamKrier/file-concat/commit/af69b2f9fd5eaee699d3a70c119b9147c7a5042c))
* **web:** the hero drops the benchmarks announcement ([21ad18e](https://github.com/CeamKrier/file-concat/commit/21ad18ee655e2625496c0840789b445e1480c2b9))
* **web:** the reading bar names each reader's download size ([38a1df0](https://github.com/CeamKrier/file-concat/commit/38a1df0b20e090949bf760d2af7485444963d06f))

### Bug Fixes

* **core:** GitHub import takes pasted links and spends one request ([9d7c2e7](https://github.com/CeamKrier/file-concat/commit/9d7c2e7357c62009a21db87fe6a56e025581097c))
* **web:** Download stays in the phone bar when Share leads it ([ae4bb81](https://github.com/CeamKrier/file-concat/commit/ae4bb81cc88efb6b23ed7c37e753e05e91814792))
* **web:** the result screen opens on its final figures ([ddd9f78](https://github.com/CeamKrier/file-concat/commit/ddd9f78b23a100650ed92061a05b536c83d865c1))

## [2.8.0](https://github.com/CeamKrier/file-concat/compare/v2.7.1...v2.8.0) (2026-10-23)

### Features

* **web:** import_failed records why a fetch failed ([7c06a60](https://github.com/CeamKrier/file-concat/commit/7c06a60326c6f85d929e072eaf37321e9ab22364))
* **web:** read the first pages of scans the caps held ([445da07](https://github.com/CeamKrier/file-concat/commit/445da0759380c5f94df114ff7f7e82ecbac5d734))
* **web:** record the release a page loaded ([87387c2](https://github.com/CeamKrier/file-concat/commit/87387c260418e2ce9fb624014a160e4fa3503a18))

## [2.7.1](https://github.com/CeamKrier/file-concat/compare/v2.7.0...v2.7.1) (2026-10-18)

### Bug Fixes

* **web:** empty-screen counters fire only on an empty screen ([0b5e614](https://github.com/CeamKrier/file-concat/commit/0b5e614f9891a37a055e0e684fbb0f42319cebf5))

## [2.7.0](https://github.com/CeamKrier/file-concat/compare/v2.6.0...v2.7.0) (2026-10-17)

### Features

* **web:** /benchmarks, every FileConcat benchmark on one page ([0e61d0e](https://github.com/CeamKrier/file-concat/commit/0e61d0e9e518f6188eabffaa8d57deb23a02154a))

## [2.6.0](https://github.com/CeamKrier/file-concat/compare/v2.5.0...v2.6.0) (2026-10-17)

### Features

* **web:** phone landing with one button, result actions in a bottom bar ([71685db](https://github.com/CeamKrier/file-concat/commit/71685dbd134d3eb92f2b34c065c4c2251dea7adb))
* **web:** what markitdown and Tika miss, measured against FileConcat 2.6 ([3a58d29](https://github.com/CeamKrier/file-concat/commit/3a58d296df27cd3a64f74c29392cb3a66a086098))

### Bug Fixes

* **core:** binary from the first bytes is named binary, not cut to a stub ([d3cdbb7](https://github.com/CeamKrier/file-concat/commit/d3cdbb712d4da8025b3977e2689609beb41d767d))
* **core:** read zip64 central directories for flags and names ([97a8445](https://github.com/CeamKrier/file-concat/commit/97a8445b92f54d708af035f9870b6e71f270b798))
* **web:** a web page's image keeps its hover title ([75d8fd8](https://github.com/CeamKrier/file-concat/commit/75d8fd89a464818cdc2065143e5a68893642cff7))
* **web:** markitdown vs Tika post measured at the image-title fix ([6a198ac](https://github.com/CeamKrier/file-concat/commit/6a198ac7f81b69b69f376c260b23e9fb430caa28))

## [2.5.0](https://github.com/CeamKrier/file-concat/compare/v2.4.0...v2.5.0) (2026-10-17)

### Features

* **cli:** read by content, guess legacy encodings, cut binary tails ([f80486f](https://github.com/CeamKrier/file-concat/commit/f80486f7e152df43541f5b02d0e43f7746c1f579))
* **core,web,cli:** name encrypted and DRM-protected files from their bytes ([33a584c](https://github.com/CeamKrier/file-concat/commit/33a584ca307bdd6869c8db20a379e6f4280faee1))
* **core:** decide text by control bytes, guess legacy encodings ([02b063b](https://github.com/CeamKrier/file-concat/commit/02b063bfa54482d07e6a86155c775d63fff5ea40))
* **web:** count Clipper store clicks and blog try-it entries ([143d454](https://github.com/CeamKrier/file-concat/commit/143d454879148a05e5cceed0eb1b58f0db651fe8))
* **web:** count how a file-panel session ends, even when the tab closes ([d9fc454](https://github.com/CeamKrier/file-concat/commit/d9fc454e7000dfdb716f67a5c8c20324e5dd0f71))
* **web:** count the visit's device class (mobile, tablet, desktop) ([e17bdfc](https://github.com/CeamKrier/file-concat/commit/e17bdfcfdfe030566f68a893dd18325d510e375e))
* **web:** limit pages answer the cap in one line above the drop zone ([0638788](https://github.com/CeamKrier/file-concat/commit/06387881e3a0e8f1be76684f48563e3909081d86))
* **web:** list each unreadable file by why on the empty screen ([832a9b6](https://github.com/CeamKrier/file-concat/commit/832a9b69748aef2d97346dc15ae1d715580caada))
* **web:** pick files in a pane beside the live result ([8e0c19e](https://github.com/CeamKrier/file-concat/commit/8e0c19efeeeb3b8e94b1bfbcf518d035928778e1))
* **web:** the long-conversation page leads with the Clipper ([7ac74a0](https://github.com/CeamKrier/file-concat/commit/7ac74a0f83062202517ada55d6fc439d8f2405ba))

### Bug Fixes

* **core:** files under extensions a text format shares are read, not pruned ([f00e67f](https://github.com/CeamKrier/file-concat/commit/f00e67fdfa55a9162b1d3981b74210f61215567d))
* **core:** judge a binary-looking head with the window after it ([373900b](https://github.com/CeamKrier/file-concat/commit/373900b4342d74a22dfa82b76081899be37169a4))
* **web:** a tree toggle on a big drop no longer freezes the page ([cfd8a88](https://github.com/CeamKrier/file-concat/commit/cfd8a88cb3fbf7ce887aa841165623290179e7fe))
* **web:** cite OpenAI's supported file types where the page now lives ([c0cb53e](https://github.com/CeamKrier/file-concat/commit/c0cb53e3f1ba8f31463629cff6b6e0792d47f324))

## [2.4.0](https://github.com/CeamKrier/file-concat/compare/v2.3.0...v2.4.0) (2026-10-16)

### Features

* **core:** a .doc numbers its notes at their marks, marks its headings, and shows capitals as capitals ([a61ae39](https://github.com/CeamKrier/file-concat/commit/a61ae39b8ee4935d2b329290f821a26fde3466d3))
* **core:** a .doc phonetic guide comes through as base(reading) ([3be6963](https://github.com/CeamKrier/file-concat/commit/3be6963a290978ba976f8696c4472e622c426c79))
* **core:** a .ppt numbered list shows its numbers ([7793d9c](https://github.com/CeamKrier/file-concat/commit/7793d9cbe1870826cb5704421adc2d73a2cf9dfa))
* **core:** a bounce, a forward and enriched mail read in full ([54ebb1d](https://github.com/CeamKrier/file-concat/commit/54ebb1d7509255b7d85281564df500b609271715))
* **core:** a deck names its sections, custom shows and slide names, and a merged-away cell is empty ([d7c2ba8](https://github.com/CeamKrier/file-concat/commit/d7c2ba86bdd5300b31544f5d0d5ddd1745a92c67))
* **core:** a document's own title comes first as [Title: ...] ([b5353de](https://github.com/CeamKrier/file-concat/commit/b5353de299651d806cd410439c4649712abb07c4))
* **core:** a link's address comes through as [text](address) ([b4394e8](https://github.com/CeamKrier/file-concat/commit/b4394e83b238e82986be6c0b6e84c9ed080b8c1e))
* **core:** a notebook names a plot by its repr and fences a raw cell, and an epub marks its auxiliary content ([801273e](https://github.com/CeamKrier/file-concat/commit/801273e1a41bce56838ed6702beda9c05669a20e))
* **core:** a PDF page heading names the number the page is printed with ([dfdeb4a](https://github.com/CeamKrier/file-concat/commit/dfdeb4a237eae08dcdd4ff12e54b788335628e32))
* **core:** a PDF's review comments come through as [Comment, author: text] ([dcbc7ae](https://github.com/CeamKrier/file-concat/commit/dcbc7ae3abc213230527a0de9a81aa88af87505a))
* **core:** a picture's alternative text comes through as [Image: ...] ([9e06495](https://github.com/CeamKrier/file-concat/commit/9e064954335bcca3328cbc0a547fa2c334b9f456))
* **core:** a PowerPoint 97-2003 deck is read by core's own reader ([59adae5](https://github.com/CeamKrier/file-concat/commit/59adae515c63cc274241347815143a3a51b63789))
* **core:** a sheet names the rows and columns it hides, and a very hidden sheet is left out ([a7de12e](https://github.com/CeamKrier/file-concat/commit/a7de12e87378eec4931ccbebd5b3819d440d496d))
* **core:** a spreadsheet's validation messages, allowed values and named ranges come through ([0ef002a](https://github.com/CeamKrier/file-concat/commit/0ef002a29a1c5d6def0cf66fbea2ded4807f8a5a))
* **core:** a Word form's check boxes and drop-downs, and an ODT form field's value, come through ([e4959a8](https://github.com/CeamKrier/file-concat/commit/e4959a817bab6a84fe8b6cc17ccb7a7d490b060f))
* **core:** a Word paragraph whose mark was deleted joins the next one ([5cda13b](https://github.com/CeamKrier/file-concat/commit/5cda13bbf7fdbe80805eff9a8e0922028cdf2254))
* **core:** a Word SmartArt diagram is named before its text ([1fd1d49](https://github.com/CeamKrier/file-concat/commit/1fd1d49a1c626282a5581761ebc431cf3840fd02))
* **core:** an .odt link title, custom footnote mark and image text read ([09735d9](https://github.com/CeamKrier/file-concat/commit/09735d9a09c1e8262214af08307df86575ddb6c0))
* **core:** an email names who sent it for whom, without its page title, inline images or signature ([13cd49b](https://github.com/CeamKrier/file-concat/commit/13cd49b9ffcacbaa7d85b3aa322a4297608e4100))
* **core:** an Outlook calendar item says what kind it is ([ed0fdf7](https://github.com/CeamKrier/file-concat/commit/ed0fdf7b7453df48400ce3e3966016da0664181b))
* **core:** an xls chart and text box come through ([0506673](https://github.com/CeamKrier/file-concat/commit/050667353e12a19a64c760a15ce19df961490a3b))
* **core:** RTF choices a reader must make are made before anydoc ([54460e5](https://github.com/CeamKrier/file-concat/commit/54460e589df4ff451ef01c06d0c43511ea34fe05))
* **core:** Symbol-font characters and no-break hyphens come through ([8cf1d70](https://github.com/CeamKrier/file-concat/commit/8cf1d70d5f9bc5b62d1044a0e95101c6541ce373))
* **web:** a PDF page's vertical lines come through after its text ([5afa582](https://github.com/CeamKrier/file-concat/commit/5afa5827d7729e76ea82bd95f9bae47d36b62fbf))
* **web:** a PDF's form fields and attached files come through ([1c57584](https://github.com/CeamKrier/file-concat/commit/1c57584aa0ca1182698814895ad6542a7da429e8))
* **web:** a saved page's form fields, details summary and code language come through ([d05c2cd](https://github.com/CeamKrier/file-concat/commit/d05c2cde4b8e1845d7191322bab7f47ef57d09ce))
* **web:** an xls macro sheet is labelled as one ([d724b45](https://github.com/CeamKrier/file-concat/commit/d724b45a170653f2ea63f8ca0edf5ca1dabd3bfa))

### Bug Fixes

* **core:** a .doc leaves out text its style hides ([32ff2b0](https://github.com/CeamKrier/file-concat/commit/32ff2b0c15808a4a4b309ccf51dcff7cc559b66e))
* **core:** a .doc link to a bookmark stays plain text ([9ac9fbb](https://github.com/CeamKrier/file-concat/commit/9ac9fbb57ca97c5dfa6ee3d4f550f2926af7d934)), references [x01#_Toc](https://github.com/CeamKrier/file-concat/issues/_Toc)
* **core:** a .doc list paragraph carries the label Word prints for it ([81a1bd9](https://github.com/CeamKrier/file-concat/commit/81a1bd94fff8ee4f413ab1426edf504885999309))
* **core:** a .doc or .ppt core declines is named for what it is ([4efdc06](https://github.com/CeamKrier/file-concat/commit/4efdc064bb71cc2df78e0402153e00203574db78))
* **core:** a .doc table keeps its rows ([de33a0d](https://github.com/CeamKrier/file-concat/commit/de33a0d763f45c222abc9b6d17333c43065d104a))
* **core:** a chart is read as a table of its data where it sits, and a workbook's sheets keep their own names ([b69bb9e](https://github.com/CeamKrier/file-concat/commit/b69bb9ef6e4980c74da6b3ad147bc92af8ef99a3))
* **core:** a docx absolute-position tab is read as a tab ([b70f3de](https://github.com/CeamKrier/file-concat/commit/b70f3dee180d829ef6265b72aa229843b7a8bfdd))
* **core:** a docx leaves out the text its author hid and its unfilled prompts ([e599eeb](https://github.com/CeamKrier/file-concat/commit/e599eeba069d4346535eaf2ae923829f12364a4b))
* **core:** a docx list item carries the label Word prints for it ([a4a46a0](https://github.com/CeamKrier/file-concat/commit/a4a46a0c6e443756499eb580f786c7f66377a773))
* **core:** a docx prints a tracked move once, at its destination ([ae13615](https://github.com/CeamKrier/file-concat/commit/ae13615d6a7abfb619234f971e3ec52637c7303d))
* **core:** a docx ruby reading follows its base in parentheses ([d84a995](https://github.com/CeamKrier/file-concat/commit/d84a9953c71d60aa0abdb310b4a9a9aba69c8b17))
* **core:** a flowed quoted line joins without a stray > ([feb2ad2](https://github.com/CeamKrier/file-concat/commit/feb2ad252552e95471fce2218c93dbdfa9416b4e))
* **core:** a list label template is capped at 64 characters ([38aedbf](https://github.com/CeamKrier/file-concat/commit/38aedbf67d9afc2a379b84a2d668400c79dbc5ad))
* **core:** a meeting invite's event is read instead of listed as unnamed-1 ([98cd4b7](https://github.com/CeamKrier/file-concat/commit/98cd4b795a7858be552d9fbe7cca577ee4703bb1))
* **core:** a nested table and a merged sheet range keep their columns ([7cbba41](https://github.com/CeamKrier/file-concat/commit/7cbba412c6fbdfa328a60a47a08fb01b7f7a3152))
* **core:** a notebook output with only markdown or HTML is read, and stderr is fenced apart ([c334b9f](https://github.com/CeamKrier/file-concat/commit/c334b9f531422a05d92dd1023f4af31946395fbb))
* **core:** a PDF table's empty cell keeps its slot again ([630dc6d](https://github.com/CeamKrier/file-concat/commit/630dc6dab63c087768a9c8c49a2a49dccd991f46))
* **core:** a PDF that opens with a layer switched off says its text is included ([6cd4fed](https://github.com/CeamKrier/file-concat/commit/6cd4fed5788b3234487a4d8095af5bf011893e94))
* **core:** a subtitle line's markup is read in one pass ([1a72f84](https://github.com/CeamKrier/file-concat/commit/1a72f841b01f9cf36597cb41da46b582ca1c7932))
* **core:** a WebVTT ruby reading follows its base in parentheses ([be4c113](https://github.com/CeamKrier/file-concat/commit/be4c11374809f9f8f1e8ba20bbc376eaa3ee3e5c))
* **core:** a Word 97 document leaves its hidden text out ([4845e55](https://github.com/CeamKrier/file-concat/commit/4845e55815cb0a0a50c5d1dab64bfee3a4c43aae))
* **core:** a Word 97 document leaves its tracked deletions out ([af5f86d](https://github.com/CeamKrier/file-concat/commit/af5f86dece4dcf1cbdb8613ba9b9da14660be450))
* **core:** a Word 97 document's comments are read, labelled with their author ([f416f8d](https://github.com/CeamKrier/file-concat/commit/f416f8d4d8e7d2069cfbd51fa6fc5c38d9df8993))
* **core:** a Word 97-2003 document's page headers and footers are read ([13a40ee](https://github.com/CeamKrier/file-concat/commit/13a40eed809ba15917f99ee406c4047bda76d77c))
* **core:** a workbook name that points at an error is left out ([bbfa6e5](https://github.com/CeamKrier/file-concat/commit/bbfa6e5771a774386e77aab546699e8b9ddea62f))
* **core:** an empty ODS styles part no longer sinks the file; a cut .doc says so ([2669bc2](https://github.com/CeamKrier/file-concat/commit/2669bc2b57348f4420482d30972222cccd125805))
* **core:** an epub with prefixed package XML or a bare chapter href is read ([7f7c8d0](https://github.com/CeamKrier/file-concat/commit/7f7c8d0e0d3705d7c8e086a1be0784ccf109c6fd))
* **core:** an Excel note reads without its author twice, a threaded one as its messages ([3337207](https://github.com/CeamKrier/file-concat/commit/3337207fc04cc443d4e2cac32b76028b2cc8882a))
* **core:** an HTML mail or notebook output is flattened in one pass ([f7fd12e](https://github.com/CeamKrier/file-concat/commit/f7fd12e3de8c4af21f5adaffb753f3967f1e76e0))
* **core:** an HTML-only mail leaves out what its sender hid ([25a26cf](https://github.com/CeamKrier/file-concat/commit/25a26cfe1e7eb213b406ae8c631567cfe88a9da7))
* **core:** an HTML-only mail's table keeps its cells apart ([a1d28b0](https://github.com/CeamKrier/file-concat/commit/a1d28b0d421deefef156d0bb554477f88522146c))
* **core:** an ODT list item carries its number or bullet ([8fdea3f](https://github.com/CeamKrier/file-concat/commit/8fdea3f7585ee3e0ccda582174dd64674d122940))
* **core:** an ODT's first-page and left-page headers and footers are read ([4132eb9](https://github.com/CeamKrier/file-concat/commit/4132eb9565e367c64f5b7f0b48c0f5835c2d96bd))
* **core:** an OpenDocument file leaves its hidden text out and labels hidden sheets and slides ([7f8c73f](https://github.com/CeamKrier/file-concat/commit/7f8c73f2dcde594c17b69345b76bfc7b4c5042fd))
* **core:** an Outlook message keeps recipient addresses, its Bcc, and a meeting's time and place ([fa5e02c](https://github.com/CeamKrier/file-concat/commit/fa5e02c472b582fd5122512bfc8d1802d5f5f7c1))
* **core:** an Outlook message with only an RTF or string HTML body is read ([fa66571](https://github.com/CeamKrier/file-concat/commit/fa665715da8fc8fac3c9a8e66f046ff1977fabd8))
* **core:** an RTF document leaves its hidden text and tracked deletions out ([709a6e5](https://github.com/CeamKrier/file-concat/commit/709a6e5c033dc57214e4ba17df94df761385f53f))
* **core:** an xls form button reads as a button, not a text box ([c813968](https://github.com/CeamKrier/file-concat/commit/c8139684f6dc6d18dcb4769b265a1705fce0f30f))
* **core:** read office files with officeparser 8.1.1 ([3192655](https://github.com/CeamKrier/file-concat/commit/31926551af8d632d6c998f2b72a4b21608428691))
* **core:** review comments are read, labelled with their author ([184fc2d](https://github.com/CeamKrier/file-concat/commit/184fc2d41a413401e969e1412a1d3859dd500306))
* **core:** sheet print headers and slide master text are read ([dc1f1fb](https://github.com/CeamKrier/file-concat/commit/dc1f1fb1a4a3850407faa6601063f1d355260a5f))
* **core:** the bundle names what a reader could not get from a file it read ([ad30a1f](https://github.com/CeamKrier/file-concat/commit/ad30a1fe2bb143d895879c6dbd003f3a184663f1))
* **web:** a .xls name holding a constant no longer drops the sheet read ([ffec89f](https://github.com/CeamKrier/file-concat/commit/ffec89feac09e956308f727e5f7787a2a2a9cd91))
* **web:** a 97-2003 file behind a byte-order mark is read, a broken one named ([c44ab1f](https://github.com/CeamKrier/file-concat/commit/c44ab1f4c866e508aa17cdd8e8b4740497a8b838))
* **web:** a chartsheet keeps its name and its chart's title instead of vanishing ([a9a3bf8](https://github.com/CeamKrier/file-concat/commit/a9a3bf8579d3b1dc128330bc9c05a58afc285997))
* **web:** a diagonal watermark no longer costs a PDF page a line ([6db828e](https://github.com/CeamKrier/file-concat/commit/6db828efc1c8c6262c5e5ca87af5047ba04e4e0b))
* **web:** a page saved with no address drops data: pictures too ([3aed49e](https://github.com/CeamKrier/file-concat/commit/3aed49e6096223a86ccc7371bee07c1dd3415dca))
* **web:** a PDF page set sideways is read upright instead of coming out empty ([aa28da9](https://github.com/CeamKrier/file-concat/commit/aa28da9ddcfc56240eb754a0766c15a19bacf391))
* **web:** a PDF word split at a line's end is joined in table cells too ([8ca20f3](https://github.com/CeamKrier/file-concat/commit/8ca20f37baac02e58a2e9559fbdd33b7d3fe071f))
* **web:** a saved page read whole and an ebook leave out what the author hid ([c421f9e](https://github.com/CeamKrier/file-concat/commit/c421f9e43db9161c40e6c7420c935ac7f4c9d75a))
* **web:** a saved React page reads its streamed content; the floor counts text ([d7d7b9b](https://github.com/CeamKrier/file-concat/commit/d7d7b9b596b60ae9c3701fe15a54a6aa54933350))
* **web:** a workbook's cell comments are read, naming the cell ([033f646](https://github.com/CeamKrier/file-concat/commit/033f6462da92c2e42cf547226a32620639daeddc))
* **web:** a workbook's charts and text boxes follow its sheet's rows ([4f0f089](https://github.com/CeamKrier/file-concat/commit/4f0f089e8d87c5c32ea680fd07207195ad2f770a))
* **web:** a workbook's hidden and very hidden sheets are labelled ([e8c4a32](https://github.com/CeamKrier/file-concat/commit/e8c4a323c0d2ffc4371e0aa2d621c88d09ac7d41))
* **web:** an HTML formula reads as its TeX, a drawing as its label and text ([66ad81b](https://github.com/CeamKrier/file-concat/commit/66ad81b3ee7ca1af91a9f618db28468b672a08ac))
* **web:** an HTML table is read as a Markdown pipe table ([b4e407a](https://github.com/CeamKrier/file-concat/commit/b4e407a8dcfc72284ef124018e68b1beb57c0c8d))
* **web:** an ODT or EPUB whose mimetype part is not first is read, not unpacked ([6d300dd](https://github.com/CeamKrier/file-concat/commit/6d300ddebea8641d1abcd5a6ba2b265012067752))
* **web:** an RTF document's comments are read, labelled with their author ([8575ae5](https://github.com/CeamKrier/file-concat/commit/8575ae521d7873b6a02e63729c8af8985ab9725b))
* **web:** an RTF document's page headers and footers are read ([838a826](https://github.com/CeamKrier/file-concat/commit/838a826c515eb1ac177410ffdd8c6ef3d23ff86c))
* **web:** an xls sheet's print header and footer are read ([7aac079](https://github.com/CeamKrier/file-concat/commit/7aac07986a56dece7137bedf8e15c0e8460511cd))
* **web:** liteparse 2.16, which drops PDF text a clip hides ([dd4f9d6](https://github.com/CeamKrier/file-concat/commit/dd4f9d6ba0ab100fa9851a437c257ac6a4283042)), references [#491](https://github.com/CeamKrier/file-concat/issues/491)
* **web:** PDF prose cut into columns is read as text, not a table ([d69176e](https://github.com/CeamKrier/file-concat/commit/d69176e24b05fa5817b6305f8c86782a7640ad55))
* **web:** PDF table cells no longer lose their first word to a rule ([8f678b4](https://github.com/CeamKrier/file-concat/commit/8f678b4c281c45b9b5421c00d6dbd6d5a1b75912))
* **web:** PDF tables keep their header row and columns across ruled regions ([2d05a68](https://github.com/CeamKrier/file-concat/commit/2d05a6866704ceb368bd3cf24b6ae8721df3655a))
* **web:** the formats page says sheet headers and slide master text are read ([1cc8aeb](https://github.com/CeamKrier/file-concat/commit/1cc8aeb3bd4c0d96d26159c8fc20fd904303ca05))
* **web:** the formats page says what happens to hidden text and chart text ([2b03164](https://github.com/CeamKrier/file-concat/commit/2b03164160041bbca0bf0d5200b18ecbffdfedd3))
* **web:** the formats page says which charts are read as data ([11fcfb0](https://github.com/CeamKrier/file-concat/commit/11fcfb02362392d1d2eca152d6a6d55998af3674))
* **web:** the formats page says Word, ODT and RTF headers and footers are read ([8445a0a](https://github.com/CeamKrier/file-concat/commit/8445a0a69b06ef7eae5eccf698e4b0765a09432c))

## [2.3.0](https://github.com/CeamKrier/file-concat/compare/v2.2.0...v2.3.0) (2026-10-14)

### Features

* **cli:** measure the browser's reader chain beside the CLI's ([620e77c](https://github.com/CeamKrier/file-concat/commit/620e77cd6b175e34ef5ee3a72b91869e57c15698))
* **web:** add the five format-to-text converter pages ([a3ec84d](https://github.com/CeamKrier/file-concat/commit/a3ec84d15735082b27f98dd592e7c91c0f52582b))
* **web:** add the ZIP upload guide ([c0d9d6b](https://github.com/CeamKrier/file-concat/commit/c0d9d6b6c0257e5be7a20bcece1dd793becd66b1))

### Bug Fixes

* **cli:** README scopes the privacy line; voice test reads the CLI README and the extension ([4d92e49](https://github.com/CeamKrier/file-concat/commit/4d92e49e6597db20d5191ddbe1897f3a985e5bf9))
* **core:** a deck's speaker notes are labelled and its slide chrome thinned ([de09490](https://github.com/CeamKrier/file-concat/commit/de094906c9bf0af50af12bab40e36271f78307a2))
* **core:** a PDF's page numbers are found out of step, and a title beside one stays ([5c94bd9](https://github.com/CeamKrier/file-concat/commit/5c94bd94fd83379b60cdf5b66171730eba2f60f7))
* **core:** quoted history in HTML-only mail is marked, not merged into the reply ([233832d](https://github.com/CeamKrier/file-concat/commit/233832d5cd8d685385493356a07293abb927f54d))
* **extension:** the panel names FileConcat, not the tab, in 0.3.2 ([57881c2](https://github.com/CeamKrier/file-concat/commit/57881c2d87d5e9a7a25b0ca54f3355454949fbcc))
* **web:** a page with no article found loses its chrome too ([d56dc51](https://github.com/CeamKrier/file-concat/commit/d56dc51b2bcbb452cd9a646dfda631f09050d306))
* **web:** a workbook's rows lose the padding out to the sheet's range ([1a2dfa5](https://github.com/CeamKrier/file-concat/commit/1a2dfa5c47a8b7b4aafb798d7b4406c937165b32))
* **web:** docs facts, voice words and slop list across the copy ([924e1d6](https://github.com/CeamKrier/file-concat/commit/924e1d68b14cd6478c9a3fa47889df54ae2899ff))
* **web:** extraction post and PDF guide on the 2.2 measurement ([5652695](https://github.com/CeamKrier/file-concat/commit/56526950fe4ad78031efcc1fde96aff9d6c7a57f))
* **web:** extraction posts report the running header kept once ([f5e5b40](https://github.com/CeamKrier/file-concat/commit/f5e5b40b049a94912c9fc1599221ff254a3ccfff))
* **web:** keep one copy of a PDF's running header ([db45f92](https://github.com/CeamKrier/file-concat/commit/db45f9289b2db4804411460ecc30d74a00b26874))
* **web:** mask the output preview in Clarity recordings ([308a97d](https://github.com/CeamKrier/file-concat/commit/308a97df373c41b81c1dbdc36d0a0d8a7465cc43))
* **web:** one page per search intent for the convert guides and the folder page ([9bcbb18](https://github.com/CeamKrier/file-concat/commit/9bcbb18198d315699a56b37def7d946d68e5a5ba))
* **web:** read the shipped copy against the voice ([287271c](https://github.com/CeamKrier/file-concat/commit/287271c5d6606e708a0bfa4a1efd8e33d7293d30))
* **web:** same drop verb and scoped privacy line on the how-to pages ([6ba940c](https://github.com/CeamKrier/file-concat/commit/6ba940cf95baba15e3a576ffb70d3ea9f547fdf1))
* **web:** scope "nothing uploaded" to the files ([aa367a0](https://github.com/CeamKrier/file-concat/commit/aa367a024b29e52f01ee3e0ada76f0010531a630))
* **web:** stop promising privacy past the paste ([b7210dc](https://github.com/CeamKrier/file-concat/commit/b7210dc36c7a0ca4a80a938208b6802ae7175d69))
* **web:** url import reads a live page as text, and says why a site refused ([a8cc075](https://github.com/CeamKrier/file-concat/commit/a8cc07584d9dcbd515ae1842baad169852056679))
* **web:** voice test bans phrases from two AI cliche corpora ([99e184c](https://github.com/CeamKrier/file-concat/commit/99e184c2bf926ab797a4bc32e9b46c2767ff0cde))

## [2.2.0](https://github.com/CeamKrier/file-concat/compare/v2.1.0...v2.2.0) (2026-10-08)


### Features

* **web:** name the measured version in a research post's snapshot note ([d508a9f](https://github.com/CeamKrier/file-concat/commit/d508a9f0f8f93ee5f78488bbe53b7ad4f6da85d4))
