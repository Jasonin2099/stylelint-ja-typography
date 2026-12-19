# ja-typography/no-break-all-on-mixed-text

[日本語](./no-break-all-on-mixed-text.ja.md)

Report `word-break: break-all` on Japanese text, where it also breaks English words, product names and numbers in the middle. Opt-in: not in `recommended`.

```css
:lang(ja) .entry { word-break: break-all; }
/**                             ↑
 * "JavaScript" can end a line as "Java" + "Script", "2026" as "20" + "26" */
```

## Why

`break-all` treats letters and digits (the `AL` and `NU` line-breaking classes) as if they were ideographs, so a line can break between any two of them, and hyphenation is not applied ([CSS Text 3, § 5.1 `word-break`](https://www.w3.org/TR/css-text-3/#word-break-property)). Japanese itself already breaks between kana and kanji with `word-break: normal`; `break-all` only changes the Latin words and numbers mixed into it. CSS Text 3 notes that the value “is also often used in a context where the text consists predominantly of CJK characters with only short non-CJK excerpts”, which is why this rule is opt-in rather than recommended.

JLREQ is stricter for running text: “A sequence of Western characters in a Western word should not be broken across a line-break, except where hyphenation is allowed” ([JLREQ § 3.2.6 Handling of Western Text in Japanese Text using Proportional Western Fonts](https://www.w3.org/TR/jlreq/#handling_of_western_text_in_japanese_text_using_proportional_western_fonts)).

`break-all` is often added to Japanese pages only to stop a long URL or file name from overflowing a narrow column. `overflow-wrap: anywhere` does that without touching words that fit: it breaks a word only when there is no other way to fit the line, and it also lets the box shrink below the word's width ([CSS Text 3, § 5.4 `overflow-wrap`](https://www.w3.org/TR/css-text-3/#overflow-wrap-property)). `overflow-wrap: break-word` also works but does not shrink the min-content size. Browser support for `overflow-wrap: anywhere`: Chrome 80, Firefox 65, Safari 15.4 (MDN browser-compat-data 8.1.12).

```css
:lang(ja) .entry { overflow-wrap: anywhere; }
```

## How Japanese text is detected

Same as the other rules in this plugin: the selector uses a Japanese `:lang()` / `[lang]` form (`:lang(ja)`, `:lang(ja-JP)`, `:lang("ja")`, `[lang="ja-JP"]`, …), or the same block or an enclosing block sets a Japanese font first in `font-family` / `font`, or the `assumeJapanese` option is on. `-ms-word-break` is checked too.

## Options

### `true`

The following patterns are considered problems:

```css
:lang(ja) p { word-break: break-all; }
```

```css
body { font-family: "Hiragino Sans", sans-serif; word-break: break-all; }
```

The following patterns are *not* considered problems:

```css
:lang(ja) p { overflow-wrap: anywhere; }
```

```css
/* not known to be Japanese */
p { word-break: break-all; }
```

### `assumeJapanese: true | false`

Treat every rule as Japanese text, for stylesheets that only serve Japanese pages.

### `ignoreSelectors: ["/regex/", "string"]`

Selectors to skip, e.g. hashes or code where breaking anywhere is wanted:

```json
{ "ja-typography/no-break-all-on-mixed-text": [true, { "ignoreSelectors": ["pre", "/^\\.hash/"] }] }
```

## Autofix

Not fixable: whether `break-all` was intended depends on the content.
