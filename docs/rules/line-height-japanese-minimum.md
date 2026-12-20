# ja-typography/line-height-japanese-minimum

[日本語](./line-height-japanese-minimum.ja.md)

Report a `line-height` below 1.5 (configurable) on Japanese body text. Opt-in: not in `recommended`.

```css
:lang(ja) p {
  line-height: 1.3;
  /**          ↑
   * a line gap of 0.3em; Japanese running text uses at least 0.5em */
}
```

## Why

Japanese glyphs fill the whole em square, so the white space between lines comes only from the line gap. [JLREQ § 2.4.2](https://www.w3.org/TR/jlreq/#considerations-in-designing-the-kihon-hanmen) (W3C Group Note, 11 August 2020) says the line gap of the basic layout is usually between half an em (二分アキ) and one em (全角アキ) of the text size: half an em is acceptable for short lines, and lines longer than about 35 characters need one em or a little less. It also notes that the usual Latin line gap (a third of an em or less) is smaller because Latin letters are designed differently, and that going above one em does not make text easier to read.

In CSS, `line-height` is the height of the line box (the font size plus the leading, [CSS 2 § 10.8.1](https://www.w3.org/TR/CSS2/visudet.html#leading)). For glyphs that fill the em square, half an em of gap is `line-height: 1.5` and one em is `line-height: 2`. Many resets and Latin-first frameworks use 1.2–1.4, which is fine for English and too tight for Japanese paragraphs.

[WCAG 2.2 SC 1.4.8 Visual Presentation](https://www.w3.org/TR/WCAG22/#visual-presentation) (level AAA) also asks for line spacing of at least 1.5 within paragraphs. (SC 1.4.12 Text Spacing is about users overriding the spacing, not a value authors must set.)

## What is reported

A declaration is checked when all of these hold:

- The selector targets body text: a plain `html`, `body`, `main`, `article`, `section`, `p`, `li`, `dd`, `dt`, `td`, `th`, `blockquote`, `figcaption`, `div`, `*` or `:root` (also inside `:where()` / `:is()`), without a class, id or attribute other than `lang`. Headings, buttons and other components may be set tighter on purpose. Change the list with `bodyElements`.
- It looks like Japanese text (the same detection as the other rules): a Japanese `:lang()` / `[lang]` selector (`:lang(ja)`, `:lang(ja-JP)`, `:lang("ja")`, `[lang="ja-JP"]`, …), a Japanese font first in `font-family` / `font` on the same or an enclosing block, or `assumeJapanese: true`.
- The value can be turned into a multiple of the font size:
  - a number (`1.3`), a percentage (`130%`), `em`, or `ic` (one `ic` is the advance of 水, which is one em in Japanese fonts);
  - `px`, `rem`, `pt` … only when the same block sets `font-size` (or the `font` shorthand) in the same unit, e.g. `font-size: 16px; line-height: 20px` is 1.25;
  - the line height part of the `font` shorthand (`font: 14px/20px "Noto Sans JP"`).

Not reported: `normal` (its height comes from the metrics of the font that is actually used, so it differs between fonts and platforms and cannot be judged from the stylesheet), variables, `calc()`, and lengths whose font size is not known from the same block.

## Options

### `true`

The following patterns are considered problems:

```css
:lang(ja) p { line-height: 1.3; }
```

```css
body { font-family: "Hiragino Sans", sans-serif; line-height: 1.4; }
```

```css
:lang(ja) p { font: 14px/20px "Noto Sans JP", sans-serif; }
```

The following patterns are *not* considered problems:

```css
:lang(ja) p { line-height: 1.75; }
```

```css
:lang(ja) h1 { line-height: 1.2; } /* headings are not body text */
```

```css
p { line-height: 1.3; } /* not Japanese text */
```

### `minimum: number`

The smallest accepted line height as a multiple of the font size, between 1 and 3. Default `1.5` (a half-em gap, JLREQ's lower end). Sites with long lines may want `1.7` or more:

```json
{ "ja-typography/line-height-japanese-minimum": [true, { "minimum": 1.7 }] }
```

### `assumeJapanese: true`

Treat every declaration as Japanese text (for stylesheets used only on Japanese pages). Without it, a plain `p { line-height: 1.3; }` in a separate rule from the Japanese font is not checked.

### `bodyElements: ["p", "li"]`

Element names that count as body text (replaces the default list).

### `ignoreSelectors: ["/regex/", "string"]`

Selectors to skip (matched against the whole selector):

```json
{ "ja-typography/line-height-japanese-minimum": [true, { "ignoreSelectors": ["/\\.legal/"] }] }
```

## Autofix

Not fixable: the right value depends on the line length and design (anything from 1.5 to 2 can be right), so the rule does not pick one.
