# ja-typography/no-ms-gothic-first

[日本語](./no-ms-gothic-first.ja.md)

Report `font-family` lists where MS Gothic / MS Mincho (and their P / UI variants) come before any current Japanese font. Opt-in: not in `recommended`.

```css
body {
  font-family: "Hiragino Kaku Gothic ProN", "MS PGothic", sans-serif;
  /*                                        ↑
   * Hiragino is macOS-only, so on Windows this is the font for all Japanese text */
}
```

## Why

Browsers try the families in order for each character. CSS Fonts 4 moves on to the next family only when “no matching face exists or the matched face does not contain a glyph for the character to be rendered” ([§ 5.2 Matching font styles](https://www.w3.org/TR/css-fonts-4/#font-matching-algorithm)). MS Gothic has glyphs for all common Japanese text, so once Windows reaches it, nothing after it is used for Japanese — not Meiryo, not Yu Gothic, not the generic `sans-serif`. The same happens on a Mac with Microsoft Office, which also installs these fonts.

They are old fonts for a different job:

- **One weight.** The Windows 11 font list has a single face for each of MS Gothic, MS PGothic, MS UI Gothic, MS Mincho and MS PMincho ([Windows 11 font list](https://learn.microsoft.com/en-us/typography/fonts/windows_11_font_list)), and Microsoft describes MS Gothic as having “only one weight, with no accompanying italic style” ([MS Gothic font family](https://learn.microsoft.com/en-us/typography/font-list/ms-gothic)). Bold Japanese text is then a synthesized bold: “bold faces are often synthesized by user agents for families that lack actual bold faces” ([CSS Fonts 4 § 2.2](https://www.w3.org/TR/css-fonts-4/#font-weight-prop)). Yu Gothic ships in four weights and Meiryo / BIZ UDGothic in two.
- **Made for low-resolution screens.** MS Gothic was the default system font of Windows 3.1 and “was designed to be legible onscreen, in user interfaces on low-resolution displays. It is appropriate for headings and subheads” (Microsoft, same page).
- **Monospaced Latin.** MS Gothic and MS Mincho are fixed pitch, so English words and numbers in mixed text are set like code (the P variants are proportional).
- The fonts also carry embedded bitmaps for small sizes, which older Windows versions drew instead of the outlines (no smoothing). Whether a current browser on Windows 11 still does depends on the renderer and was not checked for this rule; it does not rely on it.

Listing a current font first keeps MS Gothic as a fallback for old systems without changing anything on them:

```css
body {
  font-family: "Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, "MS PGothic", sans-serif;
}
```

What counts as “current” here is any other Japanese font (including web fonts such as Noto Sans JP) or a generic family. macOS-only families (Hiragino / ヒラギノ, Osaka, the macOS names `YuGothic` / `YuMincho` / `游ゴシック体` / `游明朝体`, `-apple-system`, `BlinkMacSystemFont`) are skipped, because Windows does not have them. `font` shorthands are checked too; `@font-face` and values with variables are not.

A list that also names the generic `monospace` is left alone by default, since fixed pitch is then the point (code, ASCII art, forms that line up characters).

## Options

### `true`

The following patterns are considered problems:

```css
body { font-family: "MS PGothic", sans-serif; }
```

```css
body { font-family: "Hiragino Kaku Gothic ProN", "ＭＳ Ｐゴシック", sans-serif; }
```

```css
h1 { font: bold 2rem/1.4 "ＭＳ 明朝", "Yu Mincho", serif; }
```

The following patterns are *not* considered problems:

```css
body { font-family: "Yu Gothic", YuGothic, Meiryo, "MS PGothic", sans-serif; }
```

```css
body { font-family: "Noto Sans JP", "MS PGothic", sans-serif; }
```

```css
code { font-family: "MS Gothic", monospace; }
```

### `ignoreMonospace: true | false` (default `true`)

With `false`, lists that contain `monospace` are reported as well.

### `ignoreSelectors: ["/regex/", "string"]`

Selectors to skip, for example a page that has to look like an old Windows application.

```js
{ "ja-typography/no-ms-gothic-first": [true, { "ignoreSelectors": [".legacy-form"] }] }
```
