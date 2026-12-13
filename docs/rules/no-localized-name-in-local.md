# ja-typography/no-localized-name-in-local

[日本語](./no-localized-name-in-local.ja.md)

Disallow Japanese (localized) font names in `local()` inside `@font-face`.

```css
@font-face {
  font-family: "Yu Gothic M";
  src: local("游ゴシック Medium");
  /*         ↑
   * a conforming browser never matches this; use local("Yu Gothic Medium"), local("YuGothic-Medium") */
}
```

## Why

`local()` looks up a single face, and CSS Fonts 4 limits it to two names from the font's `name` table: the PostScript name (nameID 6) and the full font name (nameID 4). For fonts with several localizations of the full name, “the US English version must be used … User agents that also match other full font names, e.g. matching the Dutch name when the current system locale is set to Dutch, are considered non-conformant.” The spec also says that “localized fullnames never match” and asks authors to list both names, since which one is used “varies by platform and font” ([CSS Fonts 4 § 4.3 Font reference: the `src` descriptor](https://www.w3.org/TR/css-fonts-4/#src-desc)). Its own example aliases a Japanese font with `local(HiraKakuPro-W3)`.

So `local("游ゴシック Medium")` or `local("ＭＳ Ｐゴシック")` is skipped by a conforming browser, and the next source (or the next family) is used instead. Some engines are more lenient than the spec (Chromium's Windows font lookup table, for example, collected every localization of the full name), so a Japanese name can look fine in one browser and silently fall back in another.

This is different from `font-family`. There, family names are matched in every localization: CSS Fonts 4 § 5.1 says user agents “must recognize and correctly match all of these names independent of the underlying platform localization”, so `font-family: "游ゴシック"` is fine and this rule does not look at it. The new family name you declare with `font-family` inside `@font-face` may also be Japanese.

For well-known system fonts the message suggests both names:

| Localized full name | US English full name | PostScript name |
| --- | --- | --- |
| 游ゴシック Light / Regular / Medium / Bold (Windows) | Yu Gothic Light / Regular / Medium / Bold | YuGothic-Light / -Regular / -Medium / -Bold |
| メイリオ, メイリオ ボールド | Meiryo, Meiryo Bold | Meiryo, Meiryo-Bold |
| ＭＳ ゴシック, ＭＳ Ｐゴシック, ＭＳ 明朝, ＭＳ Ｐ明朝 | MS Gothic, MS PGothic, MS Mincho, MS PMincho | MS-Gothic, MS-PGothic, MS-Mincho, MS-PMincho |
| ヒラギノ角ゴ Pro / ProN W3, W6 | Hiragino Kaku Gothic Pro / ProN W3, W6 | HiraKakuPro-W3, HiraKakuProN-W3, … |
| ヒラギノ明朝 ProN W3, W6 | Hiragino Mincho ProN W3, W6 | HiraMinProN-W3, HiraMinProN-W6 |
| ヒラギノ角ゴシック W0–W9 | Hiragino Sans W0–W9 | HiraginoSans-W0 … HiraginoSans-W9 |

For other fonts, look the names up in the OS font viewer or with a tool such as `fc-query` / `otfinfo -i`.

A name is treated as localized when it contains kana, kanji, CJK punctuation or full-width forms. Values with variables are not checked.

## Options

### `true`

The following patterns are considered problems:

```css
@font-face { font-family: "Yu Gothic M"; src: local("游ゴシック Medium"); }
```

```css
@font-face { font-family: G; src: local("ＭＳ Ｐゴシック"), local(MS-PGothic); }
```

```css
@font-face { font-family: G; src: local(ヒラギノ角ゴシック W6); }
```

The following patterns are *not* considered problems:

```css
@font-face {
  font-family: "Yu Gothic M";
  src: local("Yu Gothic Medium"), local("YuGothic-Medium");
}
```

```css
@font-face { font-family: "游ゴシック M"; src: local("Yu Gothic Medium"); }
```

```css
p { font-family: "游ゴシック", "Yu Gothic", sans-serif; }
```

### `ignoreFonts: ["/regex/", "string"]`

Names to leave alone, for example a font that has no US English name at all (CSS Fonts 4 then uses the first localization).

```js
{ "ja-typography/no-localized-name-in-local": [true, { "ignoreFonts": ["けいふぉんと", "/^自作/"] }] }
```
