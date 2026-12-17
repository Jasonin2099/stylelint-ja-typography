# Roadmap

Each item is meant to be one self-contained change (rule or improvement + tests + EN/JA docs). Before adding a rule, check the cited spec text and browser-compat-data, and note in the docs when a behaviour is browser-specific.

## 0.1.0 (done)

- [x] `no-palt-on-body-text`
- [x] `palt-vpal-match-writing-mode` (autofix)
- [x] `no-synthetic-italic`
- [x] `keep-all-needs-overflow-wrap`
- [x] `no-line-break-anywhere`
- [x] `prefer-font-variant-east-asian` (autofix)
- [x] `no-obsolete-writing-mode` (autofix)
- [x] `text-combine-upright-supported` (autofix)
- [x] `recommended` config

## Next rules

- [x] `font-feature-settings-keep-inherited`: a child rule that sets `font-feature-settings` without `palt` silently drops an inherited `palt` (no merging in CSS Fonts 4). Report when the stylesheet enables `palt` on an ancestor-like selector and a descendant overrides the list. Also covers the `font` shorthand (resets the property) and the same element with extra conditions (`.a:hover`); watches the CJK features by default.
- [x] `prefer-font-kerning`: `"kern"` / `"vkrn"` in `font-feature-settings` → `font-kerning` (CSS Fonts 4 replacement table). Autofix when they are the only features.
- [x] `no-letter-spacing-on-body-text` (opt-in, not recommended): `letter-spacing` wider than `maximum` (default 0.05em, so the common 0.02–0.05em house tracking passes) on Japanese body text; headings and `figcaption` excluded (JLREQ § 2.1.3 lists them as places for アキ組).
- [x] `text-emphasis-position-japanese` (planned as `text-emphasis-needs-position`): the initial value `over right` is already right for Japanese, so instead of requiring a position the rule reports `under` / `left` on Japanese text and Japanese emphasis that inherits them from a root rule (CSS Text Decoration 3 § 3.4, JLREQ § 3.3.9).
- [x] `ruby-position-vertical`: `ruby-position: under` in vertical Japanese puts ruby on the left; flag unless intended.
- [x] `no-text-orientation-upright-for-latin` (opt-in): `text-orientation: upright` on whole vertical paragraphs stacks Latin words letter by letter; suggest `mixed` plus `text-combine-upright` for short runs. Reports upright on a vertical container or plain body-text selectors; short runs (classes, inline elements) and tate-chu-yoko blocks are left alone (JLREQ § 3.2.3).
- [x] `text-spacing-trim-value`: validate values against CSS Text 4 (`normal`, `space-all`, `space-first`, `trim-start`, …) and warn about values only in older drafts. Also reports spec values no browser ships (`trim-both`, `trim-all`, `auto`; Chromium 123 has the other four) unless a fallback / `@supports` is there, and the Editor's Draft per-position keywords that the Working Draft and WPT still reject.
- [x] `text-autospace-initial-value` (opt-in): reports `text-autospace: initial` / `revert` on Japanese text, since the spec (`normal`, confirmed by the CSSWG on 2025-12-10) and every shipped browser (`no-autospace`, MDN browser-compat-data 8.1.11) disagree; `requireOnRoot` also asks a Japanese root rule to set a value. Not in `recommended`.
- [ ] `word-break-auto-phrase-fallback`: `word-break: auto-phrase` is Chromium-only and Japanese-only; suggest `keep-all` + `overflow-wrap: anywhere` as the base and `@supports` for the enhancement.
  - Research 2026-12-02: MDN browser-compat-data 8.1.11 has Chrome/Edge 119+, Opera 105, Samsung 25; Firefox none; Safari only in Technology Preview. CSS Text 4 ED: behaves as `normal` when the content language is unknown (so `lang="ja"` is needed, which CSS cannot see). Browsers without it drop the declaration and keep the earlier / inherited value, usually `normal` (break anywhere between kanji/kana), which is acceptable for Japanese — so a fallback is not required, and a `keep-all` fallback is already covered by `keep-all-needs-overflow-wrap`. A narrower rule may still be worth it: a later `word-break` in the same block that overrides `auto-phrase` (it never applies), and `auto-phrase` on body text (Chrome's launch post aims it at headings and other short text). Decide before building.
- [x] `no-break-all-on-mixed-text` (opt-in): `word-break: break-all` splits Latin words in mixed text; CSS Text 3 notes it is meant for mostly-CJK text, so make it configurable rather than recommended. Reports it on Japanese text (same detection as the other rules); docs suggest `overflow-wrap: anywhere` (JLREQ § 3.2.6).
- [x] ~~`vertical-needs-text-orientation-mixed`~~: not needed. Stylelint core `declaration-property-value-keyword-no-deprecated` already reports `text-orientation: sideways-right` and fixes it to `sideways` (checked with Stylelint 18).
- [x] ~~`no-ms-ime-mode`~~: not needed. Stylelint core `property-no-deprecated` already reports `ime-mode` (checked with Stylelint 18).
- [x] `font-family-japanese-localized-name` → built as `no-localized-name-in-local`. Research 2026-12-13: for `font-family`, CSS Fonts 4 § 5.1 requires matching every localized family name, so `"游ゴシック"` alone or `"Yu Gothic"` alone is fine and pairing is not needed (the remaining cross-platform issue is different fonts per OS, e.g. Windows `Yu Gothic` vs macOS `YuGothic`, not localization). For `local()`, § 4.3 matches only the PostScript name and the US English full name and says localized full names never match, so Japanese names there are reported.
- [ ] `yu-gothic-weight`: Yu Gothic Regular renders thin on Windows; suggest `"Yu Gothic Medium"` before `"Yu Gothic"` or `font-weight: 500`. Research current Windows 11 behaviour before shipping.
- [x] `no-ms-gothic-first` (opt-in): MS Gothic / Mincho before any current Japanese font (macOS-only families skipped, so `Hiragino, MS PGothic` counts). Based on CSS Fonts 4 § 5.2 (first family with the glyph wins) and the Windows 11 font list (one face each → synthesized bold), not on the embedded bitmaps, whose current Windows 11 rendering was not checked.
- [x] `hanging-punctuation-japanese` (opt-in; planned as `hanging-punctuation-support`): a bare "Safari-only" report on every use would be noise, since other browsers just do not hang (BCD 8.1.12: Safari 10+, no Chrome / Firefox). Instead it reports the keywords that do not match JLREQ § 3.8.2 ぶら下げ組 on Japanese text: `first` (also hangs U+3000, so a full-width paragraph indent moves out), `last` (brackets), `force-end` (hangs even when it fits); `allow-end` passes. Support is noted in the docs.
- [x] `line-height-japanese-minimum` (opt-in): body `line-height` below 1.5 for Japanese paragraphs (JLREQ § 2.4.2: line gap between half an em and one em); option `minimum`. `normal` is not judged (font-dependent).
- [x] `text-justify-japanese` (planned as `text-justify-inter-character`): requiring `text-justify` next to `text-align: justify` would be noise, since the initial `auto` lets the browser pick a method for the language (CSS Text 3 § 6.4). Instead it reports `text-justify: inter-word` on Japanese text (word separators only; a common English snippet) and `none` together with `justify` in the same block. BCD 8.1.13: Firefox 55, Chrome 145, no Safari.
- [x] ~~`no-legacy-ruby-overhang`~~: not needed. Checked with Stylelint 18: `property-no-unknown` already reports `ruby-span`, and `declaration-property-value-no-unknown` reports the IE-era / old-draft values (`ruby-align: distribute-space`, `ruby-merge: collapse`). What is left is browser support (BCD 8.1.13: `ruby-overhang` Chrome 151 / Safari 18.2, no Firefox; `ruby-merge` not in BCD), which a rule cannot judge without knowing the target browsers. Note: the same core rule also reports `ruby-overhang: none` as unknown although BCD lists it.

## Infrastructure

- [ ] Fixture-based tests: run every rule against a small corpus of real-world Japanese CSS snippets to catch false positives.
- [ ] `assumeJapanese` as a shared setting (one place instead of per-rule options).
- [ ] Support `:lang(ja-JP)` / `:lang("ja")` / `[lang="ja-JP"]` variants in a shared test table.
- [ ] TypeScript type declarations (`index.d.ts`) for the plugin and options.
- [ ] Docs site generated from `docs/rules` with side-by-side rendered examples.
- [ ] Check docs links in CI.
- [ ] Release workflow (npm provenance) — only after the first release is approved.
- [ ] Test against the next Stylelint major in a scheduled CI job.

## Docs

- [ ] Japanese-first guide: “CSS for Japanese text checklist” linking each rule.
- [ ] Screenshots of before/after for `palt`, synthetic italic, `keep-all` overflow and tate-chu-yoko.
- [ ] Migration notes for sites moving from IE-era vertical text CSS.
