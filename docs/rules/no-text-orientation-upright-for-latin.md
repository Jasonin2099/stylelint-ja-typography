# ja-typography/no-text-orientation-upright-for-latin

[日本語](./no-text-orientation-upright-for-latin.ja.md)

Report `text-orientation: upright` on a whole block of vertical text, where it stands every Latin letter and digit up one by one. Opt-in: not in `recommended`.

```css
.tategaki { writing-mode: vertical-rl; text-orientation: upright; }
/**                                                      ↑
 * "JavaScript" and "2026" are stacked letter by letter; words should be rotated */
```

## Why

In vertical writing modes, `mixed` (the initial value) sets characters from horizontal-only scripts such as Latin sideways, 90° clockwise, and Japanese characters in their own upright orientation. `upright` sets the Latin characters upright too, and also makes the used `direction` `ltr` and treats every character as strong LTR for bidi reordering ([CSS Writing Modes 3, § 5.1 `text-orientation`](https://www.w3.org/TR/css-writing-modes-3/#text-orientation)).

JLREQ describes three ways to place Latin letters and European numerals in vertical Japanese text ([JLREQ § 3.2.3 Mixed Text Composition in Vertical Writing Mode](https://www.w3.org/TR/jlreq/#mixed_text_composition_in_vertical_writing_mode)):

- one by one, upright — single letters or digits, and usually acronyms such as “GNP”;
- rotated 90° clockwise — “usually adopted when Latin letters compose a word or sentence”;
- tate-chu-yoko (縦中横) — usually two-digit numbers and two or three Latin letters.

`upright` on the whole block picks the first style for everything, so ordinary words, URLs and long numbers become tall columns of letters. Keep the block at `mixed`, put `text-orientation: upright` on the short runs that should stand up (an acronym class, for example), and use `text-combine-upright: all` on two-digit numbers (see [`text-combine-upright-supported`](./text-combine-upright-supported.md) for why `digits` does not work yet).

Upright on a whole block is fine when the text really has no Latin words (or the design wants them stacked, e.g. a poem title). That is why the rule is opt-in; use `ignoreSelectors` or a disable comment for those.

Browser support: `text-orientation` with `mixed` / `upright` is in Chrome 48, Firefox 41 and Safari 14 (unprefixed; `-webkit-text-orientation` before that) (MDN browser-compat-data 8.1.12). The prefixed property is checked as well.

## What is reported

`text-orientation: upright` (or `-webkit-text-orientation: upright`) when either:

- the same block, or an enclosing (nested) block, sets a vertical `writing-mode` (`vertical-rl`, `vertical-lr` or an obsolete vertical value such as `tb-rl`; in `sideways-*` modes `text-orientation` has no effect) — the declaration sits on the vertical container itself; the nearest `writing-mode` wins, so a nested `writing-mode: horizontal-tb` stops it;
- the selector's subject is a plain body-text element (`p`, `li`, `body`, `:root`, `*` … — option `bodyElements`) without a class, id or attribute other than `lang`.

Not reported: `upright` on a class or inline element inside vertical text (`.tate .acronym`, `abbr`), and a block that also sets `text-combine-upright` (other than `none`), since tate-chu-yoko sets the run horizontally anyway. Values from `var()` are not judged.

## Options

### `true`

The following patterns are considered problems:

```css
.tate { writing-mode: vertical-rl; text-orientation: upright; }
```

```css
.tate { writing-mode: vertical-rl; & p { text-orientation: upright; } }
```

```css
.tate p { text-orientation: upright; }
```

The following patterns are *not* considered problems:

```css
.tate { writing-mode: vertical-rl; text-orientation: mixed; }
.tate .acronym { text-orientation: upright; }
```

```css
.tcy { writing-mode: vertical-rl; text-orientation: upright; text-combine-upright: all; }
```

### `bodyElements: ["string"]`

Element names that count as body text. Default: `html`, `body`, `main`, `article`, `section`, `p`, `li`, `dd`, `dt`, `td`, `th`, `blockquote`, `figcaption`, `div`.

### `ignoreSelectors: ["/regex/", "string"]`

Selectors to skip, e.g. a vertical poem title that is meant to stack Latin letters:

```json
{ "ja-typography/no-text-orientation-upright-for-latin": [true, { "ignoreSelectors": ["/^\\.poem/"] }] }
```

## Autofix

Not fixable: whether a run should stand up depends on the text, which the stylesheet does not show.
