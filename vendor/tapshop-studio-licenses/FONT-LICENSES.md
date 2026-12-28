# Included font licences and provenance

The included font families are DejaVu and Latin Modern. The WOFF files were converted from the upstream TTF/OTF files using fontTools without changing their internal naming. All 26 upstream binaries are included in `font-sources/` alongside notices. Preserve these files/notices when redistributing the handoff. The site serves the WOFFs locally; System Sans is supplied by the visitor's browser.

- DejaVu: see `original-source/fonts/DejaVu-LICENSE.txt` and `font-sources/DejaVu-LICENSE.txt`. The licence allows reproduction/distribution/use subject to retained notices and its font-name/sale restrictions.
- Latin Modern: see `font-sources/GUST-FONT-LICENSE.txt`, the upstream README, and the complete GUST/LPPL text in `original-source/fonts/LatinModern-LICENSE.txt`. Distribution and modification are permitted subject to those terms. The GUST notice recommends a different name for modified versions; do not remove or change author/font names casually. The original binaries are retained to accompany the format conversions.

No proprietary commercial webfont subscription or remote font CDN is used. These are font-specific licences; they do not assign a blanket third-party font licence to the application code.

## Webfont-to-source map

- `original-source/fonts/ts-font-0.woff` → `font-sources/DejaVuSans.ttf`
- `original-source/fonts/ts-font-1.woff` → `font-sources/DejaVuSans-Bold.ttf`
- `original-source/fonts/ts-font-10.woff` → `font-sources/lmroman10-italic.otf`
- `original-source/fonts/ts-font-11.woff` → `font-sources/lmroman10-bolditalic.otf`
- `original-source/fonts/ts-font-12.woff` → `font-sources/lmromancaps10-regular.otf`
- `original-source/fonts/ts-font-13.woff` → `font-sources/lmromancaps10-oblique.otf`
- `original-source/fonts/ts-font-14.woff` → `font-sources/lmromandemi10-regular.otf`
- `original-source/fonts/ts-font-15.woff` → `font-sources/lmromandunh10-regular.otf`
- `original-source/fonts/ts-font-16.woff` → `font-sources/lmsans10-regular.otf`
- `original-source/fonts/ts-font-17.woff` → `font-sources/lmsans10-bold.otf`
- `original-source/fonts/ts-font-18.woff` → `font-sources/lmsans10-oblique.otf`
- `original-source/fonts/ts-font-19.woff` → `font-sources/lmsansdemicond10-regular.otf`
- `original-source/fonts/ts-font-2.woff` → `font-sources/DejaVuSerif.ttf`
- `original-source/fonts/ts-font-20.woff` → `font-sources/lmsansquot8-regular.otf`
- `original-source/fonts/ts-font-21.woff` → `font-sources/lmmono10-regular.otf`
- `original-source/fonts/ts-font-22.woff` → `font-sources/lmmono10-italic.otf`
- `original-source/fonts/ts-font-23.woff` → `font-sources/lmmonocaps10-regular.otf`
- `original-source/fonts/ts-font-24.woff` → `font-sources/lmmonoltcond10-regular.otf`
- `original-source/fonts/ts-font-25.woff` → `font-sources/lmmonoprop10-regular.otf`
- `original-source/fonts/ts-font-3.woff` → `font-sources/DejaVuSerif-Bold.ttf`
- `original-source/fonts/ts-font-4.woff` → `font-sources/DejaVuSansMono.ttf`
- `original-source/fonts/ts-font-5.woff` → `font-sources/DejaVuSansMono-Bold.ttf`
- `original-source/fonts/ts-font-6.woff` → `font-sources/DejaVuSansMono-Oblique.ttf`
- `original-source/fonts/ts-font-7.woff` → `font-sources/DejaVuSansMono-BoldOblique.ttf`
- `original-source/fonts/ts-font-8.woff` → `font-sources/lmroman10-regular.otf`
- `original-source/fonts/ts-font-9.woff` → `font-sources/lmroman10-bold.otf`

## Nunito (the look of the editor)

- `fonts/nunito.woff2` is the Latin part of Nunito from Google Fonts. Copyright The Nunito Project Authors (https://github.com/googlefonts/nunito), SIL Open Font License 1.1 (https://openfontlicense.org). Used for the editor's own buttons and words, not offered for videos.

## Sticker fonts

- `fonts/stk-*.woff2` are the Latin and extended Latin parts of these Google Fonts, used by the stickers: Lilita One, Bagel Fat One, Anton, Rubik, Bangers, Pacifico, Unbounded, Space Mono, Silkscreen, Shrikhand, Knewave, Climate Crisis, Dela Gothic One, Archivo Black, Caveat Brush, Tilt Neon, DotGothic16 and Chango (SIL Open Font License 1.1), and Permanent Marker (Apache License 2.0). Each licence with its copyright line is in `sticker-fonts/`.
