# ja-typography/text-justify-japanese

[日本語](./text-justify-japanese.ja.md)

Report `text-justify: inter-word` on Japanese text, and `text-justify: none` in a block that also sets `text-align: justify`. In `recommended`.

```css
:lang(ja) .entry { text-align: justify; text-justify: inter-word; }
/**                                                    ↑
 * a common snippet for English text: Japanese lines without spaces stay unjustified */
```

## Why

`text-justify` selects how justified lines are filled ([CSS Text 3, § 6.4 `text-justify`](https://www.w3.org/TR/css-text-3/#text-justify-property)):

- `inter-word` “adjusts spacing at word separators only”, which the spec calls typical “for languages that separate words using spaces, like English or Korean”. Japanese text has no word separators, so a line made only of kana and kanji has no place to add space and is not justified, and a line with one space puts all the slack there.
- `auto` (the initial value) lets the browser choose; the spec suggests a compromise that expands both word separators and the gaps between CJK characters, or a method that follows JLREQ when the language is known.
- `inter-character` adjusts the space between every pair of characters (also inside Latin words).

JLREQ: “in Western composition, ‘justification’ is usually applied for only word spacing. In Japanese composition, it is applied for not only Western word space (cl-26) but also in several other places” ([JLREQ § 3.8.1 Necessity for Line Adjustment](https://www.w3.org/TR/jlreq/#necessity_for_line_adjustment)).

`text-align: justify; text-justify: inter-word;` is a widely copied snippet for English text. On Japanese pages, delete the `text-justify` line (or use `inter-character` if you want even spacing between all characters).

`text-justify: none` means “there are no justification opportunities within the text”, and the spec notes it is “intended for use in user stylesheets to improve readability or for accessibility purposes”. Together with `text-align: justify` in the same block the two cancel out, so the rule reports that combination in any language. `none` on its own (for example a reset in a reading-mode stylesheet) is left alone.

The rule does not ask for a `text-justify` next to every `text-align: justify`: `auto` is already suitable for Japanese.

Browser support for `text-justify`: Firefox 55, Chrome / Edge 145; Safari has no support (the declaration is dropped), so this only changes Chrome and Firefox (MDN browser-compat-data 8.1.13). The legacy values are covered by Stylelint itself: `distribute` by `declaration-property-value-keyword-no-deprecated` (fixed to `inter-character`), `inter-ideograph` / `inter-cluster` by `declaration-property-value-no-unknown`.

## How Japanese text is detected

For `inter-word`, the same as the other rules in this plugin: the selector uses a Japanese `:lang()` / `[lang]` form (`:lang(ja)`, `:lang(ja-JP)`, `:lang("ja")`, `[lang="ja-JP"]`, …), or the same block or an enclosing block sets a Japanese font first in `font-family` / `font`, or the `assumeJapanese` option is on. `text-justify` is inherited, so `inter-word` is reported even without `text-align: justify` in the same block.

## Options

### `true`

The following patterns are considered problems:

```css
:lang(ja) p { text-align: justify; text-justify: inter-word; }
```

```css
p { text-align: justify; text-justify: none; }
```

The following patterns are *not* considered problems:

```css
:lang(ja) p { text-align: justify; }
```

```css
:lang(ja) p { text-align: justify; text-justify: inter-character; }
```

```css
/* not known to be Japanese */
p { text-align: justify; text-justify: inter-word; }
```

### `assumeJapanese: true | false`

Treat every rule as Japanese text, for stylesheets that only serve Japanese pages.

### `ignoreSelectors: ["/regex/", "string"]`

Selectors to skip, e.g. English summaries on a Japanese page:

```json
{ "ja-typography/text-justify-japanese": [true, { "ignoreSelectors": ["/^\\.en-/"] }] }
```

## Autofix

Not fixable: whether to drop the declaration or switch to `inter-character` is a design choice.
