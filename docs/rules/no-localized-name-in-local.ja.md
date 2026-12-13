# ja-typography/no-localized-name-in-local

[English](./no-localized-name-in-local.md)

`@font-face` の `local()` に日本語（ローカライズされた）フォント名を書くことを禁止します。

```css
@font-face {
  font-family: "Yu Gothic M";
  src: local("游ゴシック Medium");
  /*         ↑
   * 仕様どおりのブラウザーでは一致しない。local("Yu Gothic Medium"), local("YuGothic-Medium") を使う */
}
```

## 理由

`local()` は 1 つのフェイスを探すもので、CSS Fonts 4 は照合に使う名前をフォントの `name` テーブルの 2 つに限っています。PostScript 名（nameID 6）とフルネーム（nameID 4）です。フルネームが複数の言語で入っているフォントでは「米国英語版を使わなければならない」とし、「ほかのフルネームにも一致させる UA（たとえばシステムのロケールがオランダ語のときにオランダ語名に一致させるもの）は仕様に適合しない」としています。さらに「ローカライズされたフルネームは決して一致しない」とし、どちらの名前が使われるかは「プラットフォームとフォントによって異なる」ので両方を書くよう求めています（[CSS Fonts 4 § 4.3 Font reference: the `src` descriptor](https://www.w3.org/TR/css-fonts-4/#src-desc)）。仕様の例でも日本語フォントの別名を `local(HiraKakuPro-W3)` で作っています。

そのため `local("游ゴシック Medium")` や `local("ＭＳ Ｐゴシック")` は仕様どおりのブラウザーでは読み飛ばされ、次のソース（または次のファミリー）が使われます。仕様より寛容なエンジンもあり（たとえば Chromium の Windows 用フォント表は、フルネームのすべての言語版を集めていました）、あるブラウザーでは表示できても、別のブラウザーでは黙って代替フォントになることがあります。

`font-family` とは扱いが違います。ファミリー名はどの言語版でも照合されます。CSS Fonts 4 § 5.1 は「プラットフォームのローカライズや使うシステム API などに関係なく、これらの名前をすべて認識して正しく照合しなければならない」としているので、`font-family: "游ゴシック"` は問題なく、このルールの対象外です。`@font-face` の中の `font-family` で宣言する新しいファミリー名も日本語でかまいません。

よく使われるシステムフォントについては、メッセージで両方の名前を示します。

| ローカライズされたフルネーム | 米国英語のフルネーム | PostScript 名 |
| --- | --- | --- |
| 游ゴシック Light / Regular / Medium / Bold（Windows） | Yu Gothic Light / Regular / Medium / Bold | YuGothic-Light / -Regular / -Medium / -Bold |
| メイリオ、メイリオ ボールド | Meiryo、Meiryo Bold | Meiryo、Meiryo-Bold |
| ＭＳ ゴシック、ＭＳ Ｐゴシック、ＭＳ 明朝、ＭＳ Ｐ明朝 | MS Gothic、MS PGothic、MS Mincho、MS PMincho | MS-Gothic、MS-PGothic、MS-Mincho、MS-PMincho |
| ヒラギノ角ゴ Pro / ProN W3、W6 | Hiragino Kaku Gothic Pro / ProN W3、W6 | HiraKakuPro-W3、HiraKakuProN-W3 など |
| ヒラギノ明朝 ProN W3、W6 | Hiragino Mincho ProN W3、W6 | HiraMinProN-W3、HiraMinProN-W6 |
| ヒラギノ角ゴシック W0〜W9 | Hiragino Sans W0〜W9 | HiraginoSans-W0 〜 HiraginoSans-W9 |

それ以外のフォントは、OS のフォントビューアーや `fc-query`・`otfinfo -i` などで名前を確認してください。

かな・漢字・CJK の約物・全角形を含む名前をローカライズされた名前とみなします。変数を使った値は調べません。

## オプション

### `true`

問題とみなす例：

```css
@font-face { font-family: "Yu Gothic M"; src: local("游ゴシック Medium"); }
```

```css
@font-face { font-family: G; src: local("ＭＳ Ｐゴシック"), local(MS-PGothic); }
```

```css
@font-face { font-family: G; src: local(ヒラギノ角ゴシック W6); }
```

問題としない例：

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

報告しない名前です。たとえば米国英語の名前をまったく持たないフォント（その場合、CSS Fonts 4 は最初の言語版を使います）。

```js
{ "ja-typography/no-localized-name-in-local": [true, { "ignoreFonts": ["けいふぉんと", "/^自作/"] }] }
```
