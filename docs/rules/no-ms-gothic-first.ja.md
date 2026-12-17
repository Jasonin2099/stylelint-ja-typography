# ja-typography/no-ms-gothic-first

[English](./no-ms-gothic-first.md)

`font-family` で ＭＳ ゴシック・ＭＳ 明朝（P・UI 付きを含む）が、いまの日本語フォントより前にあるものを報告します。オプトイン（`recommended` には入っていません）。

```css
body {
  font-family: "Hiragino Kaku Gothic ProN", "MS PGothic", sans-serif;
  /*                                        ↑
   * ヒラギノは macOS だけなので、Windows では日本語がすべてこのフォントになる */
}
```

## 理由

ブラウザーは文字ごとにファミリーを順に試します。CSS Fonts 4 で次のファミリーに進むのは「一致するフェイスがないか、一致したフェイスに描く文字のグリフがない」ときだけです（[§ 5.2 Matching font styles](https://www.w3.org/TR/css-fonts-4/#font-matching-algorithm)）。ＭＳ ゴシックはふつうの日本語のグリフをすべて持っているので、Windows がここまで来ると、その後ろのフォント（メイリオ、游ゴシック、総称ファミリーの `sans-serif`）は日本語には使われません。Microsoft Office をインストールした Mac でも同じフォントが入るので、同じことが起きます。

これらは別の用途のための古いフォントです。

- **ウェイトが 1 つ。** Windows 11 のフォント一覧では MS Gothic・MS PGothic・MS UI Gothic・MS Mincho・MS PMincho はそれぞれフェイスが 1 つだけで（[Windows 11 font list](https://learn.microsoft.com/en-us/typography/fonts/windows_11_font_list)）、Microsoft も MS Gothic を「ウェイトは 1 つだけで、イタリック体もない」と説明しています（[MS Gothic font family](https://learn.microsoft.com/en-us/typography/font-list/ms-gothic)）。そのため日本語の太字は疑似ボールドになります。CSS Fonts 4 も「太字のフェイスがないファミリーでは、UA が太字を合成することが多い」としています（[§ 2.2](https://www.w3.org/TR/css-fonts-4/#font-weight-prop)）。游ゴシックは 4 ウェイト、メイリオと BIZ UDゴシックは 2 ウェイトあります。
- **低解像度の画面向け。** ＭＳ ゴシックは Windows 3.1 の標準システムフォントで、「低解像度ディスプレイのユーザーインターフェースで画面上読みやすいように設計された。見出しや小見出しに向く」とされています（Microsoft、同じページ）。
- **欧文が等幅。** ＭＳ ゴシックとＭＳ 明朝は固定ピッチなので、和欧混植の英単語や数字がコードのように並びます（P 付きはプロポーショナル）。
- 小さいサイズ用の埋め込みビットマップもあり、古い Windows では輪郭ではなくそれが（スムージングなしで）描かれていました。Windows 11 のいまのブラウザーでもそうなるかはレンダラーによるもので、このルールでは確認していません。ルールはこの点に頼っていません。

いまのフォントを先に書けば、ＭＳ ゴシックは古い環境向けの代替として残り、その環境での表示も変わりません。

```css
body {
  font-family: "Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, "MS PGothic", sans-serif;
}
```

ここでの「いまのフォント」は、それ以外の日本語フォント（Noto Sans JP などの Web フォントを含む）と総称ファミリーです。macOS にしかないファミリー（Hiragino / ヒラギノ、Osaka、macOS 側の名前の `YuGothic`・`YuMincho`・`游ゴシック体`・`游明朝体`、`-apple-system`、`BlinkMacSystemFont`）は Windows にないので飛ばして判定します。`font` 一括指定も対象です。`@font-face` の中と、変数を使った値は対象外です。

総称ファミリーの `monospace` も書いてあるリストは、等幅にすること自体が目的なので（コード、アスキーアート、文字をそろえるフォームなど）既定では報告しません。

## オプション

### `true`

次のパターンは問題とみなされます。

```css
body { font-family: "MS PGothic", sans-serif; }
```

```css
body { font-family: "Hiragino Kaku Gothic ProN", "ＭＳ Ｐゴシック", sans-serif; }
```

```css
h1 { font: bold 2rem/1.4 "ＭＳ 明朝", "Yu Mincho", serif; }
```

次のパターンは問題とみなされません。

```css
body { font-family: "Yu Gothic", YuGothic, Meiryo, "MS PGothic", sans-serif; }
```

```css
body { font-family: "Noto Sans JP", "MS PGothic", sans-serif; }
```

```css
code { font-family: "MS Gothic", monospace; }
```

### `ignoreMonospace: true | false`（既定値 `true`）

`false` にすると、`monospace` を含むリストも報告します。

### `ignoreSelectors: ["/regex/", "string"]`

対象外にするセレクター。たとえば昔の Windows アプリのように見せる必要があるページなど。

```js
{ "ja-typography/no-ms-gothic-first": [true, { "ignoreSelectors": [".legacy-form"] }] }
```
