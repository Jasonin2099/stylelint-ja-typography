# ja-typography/line-height-japanese-minimum

[English](./line-height-japanese-minimum.md)

日本語の本文で `line-height` が 1.5（変更可）未満のものを報告します。オプトイン（`recommended` には入っていません）。

```css
:lang(ja) p {
  line-height: 1.3;
  /**          ↑
   * 行間 0.3em。日本語の本文は 0.5em（二分アキ）以上 */
}
```

## 理由

和字は字面が仮想ボディいっぱいに近いので、行と行のあいだの白さは行間だけで決まります。[JLREQ 2.4.2](https://www.w3.org/TR/jlreq/#considerations-in-designing-the-kihon-hanmen)（W3C Group Note、2020年8月11日）は「基本版面の行間は，基本版面の文字サイズの二分アキ以上，全角アキ以下の範囲とすることが多い．行長が短い場合は，二分アキでもよい．35字を超えるような行長では，全角アキか，それよりやや詰めた行間にするのがよい」としています。また、欧文の行間は三分アキ以下が多いが、それは文字設計の違いによること、全角アキ以上にしても読みやすくなるわけではないことにも触れています。

CSS の `line-height` は行ボックスの高さ（文字サイズ＋レディング、[CSS 2 10.8.1](https://www.w3.org/TR/CSS2/visudet.html#leading)）です。仮想ボディいっぱいの和字なら、二分アキは `line-height: 1.5`、全角アキは `line-height: 2` にあたります。リセット CSS や欧文向けのフレームワークは 1.2〜1.4 を使うことが多く、英文には十分でも日本語の段落には狭すぎます。

[WCAG 2.2 達成基準 1.4.8 視覚的提示](https://www.w3.org/TR/WCAG22/#visual-presentation)（レベル AAA）も、段落内の行送りを 1.5 以上とすることを求めています（1.4.12 テキストの間隔は、利用者が間隔を上書きできることについての基準で、制作者が設定すべき値ではありません）。

## 報告する内容

次のすべてに当てはまる宣言を調べます。

- セレクターが本文を対象にしている：クラス・ID・`lang` 以外の属性が付いていない `html`・`body`・`main`・`article`・`section`・`p`・`li`・`dd`・`dt`・`td`・`th`・`blockquote`・`figcaption`・`div`・`*`・`:root`（`:where()` / `:is()` の中も含む）。見出し・ボタンなどの部品は意図して詰めることがあるので対象外です。一覧は `bodyElements` で変えられます。
- 日本語の文字列に見える（他のルールと同じ判定です）：日本語の `:lang()` / `[lang]` セレクター（`:lang(ja)`、`:lang(ja-JP)`、`:lang("ja")`、`[lang="ja-JP"]` など）、同じブロックか外側のブロックで先頭に日本語フォントを指定した `font-family` / `font`、または `assumeJapanese: true`。
- 値を文字サイズの倍数に直せる：
  - 数値（`1.3`）、パーセント（`130%`）、`em`、`ic`（1ic は「水」の送り幅で、日本語フォントでは 1em）。
  - `px`・`rem`・`pt` などは、同じブロックで同じ単位の `font-size`（または `font` ショートハンド）がある場合だけ。例：`font-size: 16px; line-height: 20px` は 1.25。
  - `font` ショートハンドの行の高さの部分（`font: 14px/20px "Noto Sans JP"`）。

対象外：`normal`（高さは実際に使われるフォントのメトリクスで決まり、フォントや OS によって違うので、スタイルシートからは判断できません）、変数、`calc()`、同じブロックから文字サイズが分からない長さ。

## オプション

### `true`

次のパターンは問題として報告します。

```css
:lang(ja) p { line-height: 1.3; }
```

```css
body { font-family: "Hiragino Sans", sans-serif; line-height: 1.4; }
```

```css
:lang(ja) p { font: 14px/20px "Noto Sans JP", sans-serif; }
```

次のパターンは問題になりません。

```css
:lang(ja) p { line-height: 1.75; }
```

```css
:lang(ja) h1 { line-height: 1.2; } /* 見出しは本文ではない */
```

```css
p { line-height: 1.3; } /* 日本語の文字列ではない */
```

### `minimum: number`

許容する最小の行の高さ（文字サイズの倍数、1〜3）。既定は `1.5`（二分アキ、JLREQ の下限）。行長が長いサイトでは `1.7` 以上も考えられます。

```json
{ "ja-typography/line-height-japanese-minimum": [true, { "minimum": 1.7 }] }
```

### `assumeJapanese: true`

すべての宣言を日本語の文字列として扱います（日本語のページだけで使うスタイルシート向け）。これがないと、日本語フォントの指定と別のルールにある `p { line-height: 1.3; }` は調べません。

### `bodyElements: ["p", "li"]`

本文とみなす要素名（既定の一覧を置き換えます）。

### `ignoreSelectors: ["/regex/", "string"]`

対象外にするセレクター（セレクター全体と照合します）。

```json
{ "ja-typography/line-height-japanese-minimum": [true, { "ignoreSelectors": ["/\\.legal/"] }] }
```

## 自動修正

できません。適切な値は行長やデザインによって 1.5〜2 のどれもありうるので、このルールは値を選びません。
