# ja-typography/hanging-punctuation-japanese

[日本語](./hanging-punctuation-japanese.ja.md)

Report the `hanging-punctuation` keywords that do not match Japanese hanging punctuation (ぶら下げ組): `first`, `last` and `force-end`. `allow-end` passes. Opt-in: not in `recommended`.

```css
:lang(ja) p { hanging-punctuation: first force-end; }
/**                                ↑     ↑
 * the 　 paragraph indent moves into the margin; 。 hangs even when it fits */
```

## Why

JLREQ hangs only full stops and commas (句点類 cl-06 and 読点類 cl-07), and only when they would otherwise have to move to the head of the next line: “Line adjustment by hanging punctuation is a method which is only applied to full stops (cl-06) and commas (cl-07)”, and “if possible the full stops (cl-06) or commas (cl-07) are placed at the line end … In DTP there are examples of hanging punctuation like in line 3, but this may be regarded as unnecessary processing” ([JLREQ § 3.8.2 Reduction and Addition of Inter-Character Spacing](https://www.w3.org/TR/jlreq/#reduction_and_addition_of_intercharacter_space), see also § 2.5.1).

The CSS keywords ([CSS Text 3, § 8.2.1 `hanging-punctuation`](https://www.w3.org/TR/css-text-3/#hanging-punctuation-property)):

- `allow-end`: a stop or comma (including `、` `。` `，` `．`) at the end of a line *conditionally* hangs, i.e. only when it does not fit otherwise. This is JLREQ's ぶら下げ組. Not reported.
- `force-end`: a stop or comma at the end of a line always hangs, even when it fits. Reported.
- `first`: an opening bracket, quote **or ideographic space (U+3000)** at the start of the first line hangs. Japanese paragraphs are often indented with a full-width space (JLREQ § 3.5.1 uses one em as the paragraph indent); with `first` that space is moved outside the box, so the paragraph loses its indent, and a leading `「` sticks out into the margin. Reported.
- `last`: a closing bracket or quote at the end of the last line hangs, e.g. `」` after `。`. JLREQ does not hang brackets. Reported.

## Browser support

Only Safari implements `hanging-punctuation` (Safari 10; `force-end` from 16.4; MDN browser-compat-data 8.1.12). Chrome and Firefox ignore it, so `allow-end` is a safe enhancement there: lines simply do not hang. Hanging marks are placed outside the line box; CSS Text 3 notes that “if there is not sufficient padding on the block container, hanging-punctuation can trigger overflow”, so leave some inline-end padding on boxes with `overflow: hidden`.

## How Japanese text is detected

Same as the other rules in this plugin: the selector uses a Japanese `:lang()` / `[lang]` form (`:lang(ja)`, `:lang(ja-JP)`, `:lang("ja")`, `[lang="ja-JP"]`, …), or the same block or an enclosing block sets a Japanese font first in `font-family` / `font`, or the `assumeJapanese` option is on. Values with variables are skipped.

## Options

### `true`

The following patterns are considered problems:

```css
:lang(ja) p { hanging-punctuation: first; }
```

```css
:lang(ja) p { hanging-punctuation: force-end; }
```

```css
/* two problems: first and last */
:lang(ja) p { hanging-punctuation: first allow-end last; }
```

The following patterns are *not* considered problems:

```css
:lang(ja) p { hanging-punctuation: allow-end; }
```

```css
/* not known to be Japanese: English quotes may hang */
blockquote { hanging-punctuation: first last; }
```

### `assumeJapanese: true | false`

Treat every rule as Japanese text, for stylesheets that only serve Japanese pages.

### `ignore: ["first", "last", "force-end"]`

Keywords not to report, e.g. when `force-end` is a deliberate house style:

```json
{ "ja-typography/hanging-punctuation-japanese": [true, { "ignore": ["force-end"] }] }
```

### `ignoreSelectors: ["/regex/", "string"]`

Selectors to skip, e.g. English pull quotes on a Japanese page.

## Autofix

Not fixable: replacing `force-end` with `allow-end` changes where lines end, and removing `first` / `last` may be unwanted for Latin quotes.
