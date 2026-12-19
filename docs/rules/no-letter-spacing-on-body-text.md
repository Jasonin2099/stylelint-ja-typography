# ja-typography/no-letter-spacing-on-body-text

[日本語](./no-letter-spacing-on-body-text.ja.md)

Report `letter-spacing` wider than 0.05em (configurable) on Japanese body text. Opt-in: not in `recommended`.

```css
:lang(ja) p {
  letter-spacing: 0.1em;
  /**             ↑
   * running Japanese text is set solid; 0.1em per character moves a 40-character line by 4em */
}
```

## Why

Kanji and kana are designed on a square frame, and [JLREQ § 2.1.3](https://www.w3.org/TR/jlreq/#principles-of-arrangement-of-kanji-and-kana-characters) (W3C Group Note, 11 August 2020) says that in principle they are set with no extra space between the frames: solid setting (ベタ組). The page layout (基本版面) is designed on that grid: line lengths and indents are counted in characters.

The same section lists where fixed inter-character spacing (アキ組) is used instead: running heads and headings with few characters (to balance them with longer ones), captions of illustrations and tables with few characters, and some short-line poetry. Body text is not on that list.

`letter-spacing` adds the same space after every character ([CSS Text 3 § 8.2](https://www.w3.org/TR/css-text-3/#letter-spacing-property)), so on running text the characters no longer sit on the one-em grid: a box `40em` wide no longer holds 40 characters, and lines of different lengths stop lining up in vertical text and in tables of figures. Many Japanese sites add a little tracking (0.02–0.05em) as a house style; the default maximum leaves that alone and reports wider spacing.

## What is reported

A declaration is checked when all of these hold:

- The selector targets body text: a plain `html`, `body`, `main`, `article`, `section`, `p`, `li`, `dd`, `dt`, `td`, `th`, `blockquote`, `div`, `*` or `:root` (also inside `:where()` / `:is()`), without a class, id or attribute other than `lang`. Headings, captions (`figcaption`), buttons and labels may use spaced setting on purpose. Change the list with `bodyElements`.
- It looks like Japanese text (the same detection as the other rules): a Japanese `:lang()` / `[lang]` selector (`:lang(ja)`, `:lang(ja-JP)`, `:lang("ja")`, `[lang="ja-JP"]`, …), a Japanese font first in `font-family` / `font` on the same or an enclosing block, or `assumeJapanese: true`.
- The value can be turned into em:
  - `em`, `ic` (one `ic` is the advance of 水, one em in Japanese fonts) or a percentage (relative to the font size in [CSS Text 4](https://drafts.csswg.org/css-text-4/#letter-spacing-property); Chrome 145, Firefox 133, Safari 17.4 per MDN browser-compat-data);
  - `px`, `rem`, `pt` … only when the same block sets `font-size` (or the `font` shorthand) in the same unit, e.g. `font-size: 16px; letter-spacing: 2px` is 0.125em.

Not reported: `normal`, `0`, negative values (tighter setting, 詰め組, is a different decision), variables, `calc()`, and lengths whose font size is not known from the same block.

## Options

### `true`

The following patterns are considered problems:

```css
:lang(ja) p { letter-spacing: 0.1em; }
```

```css
body { font-family: "Hiragino Sans", sans-serif; letter-spacing: 0.08em; }
```

```css
:lang(ja) p { font-size: 16px; letter-spacing: 2px; }
```

The following patterns are *not* considered problems:

```css
:lang(ja) p { letter-spacing: 0.04em; }
```

```css
:lang(ja) h1 { letter-spacing: 0.2em; } /* headings may use spaced setting */
```

```css
p { letter-spacing: 0.1em; } /* not Japanese text */
```

### `maximum: number`

The widest accepted spacing in em, between 0 and 1. Default `0.05`. Use `0` for strict solid setting:

```json
{ "ja-typography/no-letter-spacing-on-body-text": [true, { "maximum": 0 }] }
```

### `assumeJapanese: true`

Treat every declaration as Japanese text (for stylesheets used only on Japanese pages).

### `bodyElements: ["p", "li"]`

Element names that count as body text (replaces the default list).

### `ignoreSelectors: ["/regex/", "string"]`

Selectors to skip (matched against the whole selector):

```json
{ "ja-typography/no-letter-spacing-on-body-text": [true, { "ignoreSelectors": ["/\\.lead/"] }] }
```

## Autofix

Not fixable: removing the spacing changes the design, and some sites want a little tracking, so the rule does not pick a value.
