# ja-typography/no-letter-spacing-on-body-text

[English](./no-letter-spacing-on-body-text.md)

日本語の本文で 0.05em（変更可）より広い `letter-spacing` を報告します。オプトイン（`recommended` には入っていません）。

```css
:lang(ja) p {
  letter-spacing: 0.1em;
  /**             ↑
   * 本文はベタ組が原則。1字 0.1em だと 40字の行で 4em ずれる */
}
```

## 理由

漢字・仮名は正方形の外枠で設計されていて、[JLREQ 2.1.3](https://www.w3.org/TR/jlreq/#principles-of-arrangement-of-kanji-and-kana-characters)（W3C Group Note、2020年8月11日）は「行に文字を配置していく際には，原則として，文字の外枠を密着させて配置するベタ組にする」としています。基本版面もこの字送りを前提に設計され、行長や字下げは字数で数えます。

同じ節の注は、アキ組を使う場合として、字数の少ない柱や見出し（字数の多いものとのバランスをとるため）、字数の少ない図版・表のキャプション、1行の字数が少ない漢詩や詩歌を挙げています。本文はここに入っていません。

`letter-spacing` はすべての文字の後ろに同じ量のアキを入れる（[CSS Text 3 8.2](https://www.w3.org/TR/css-text-3/#letter-spacing-property)）ので、本文に付けると全角の字送りから外れます。幅 `40em` のボックスに 40字が入らなくなり、縦組や数字の表で行がそろわなくなります。日本のサイトでは本文に少しだけ字間（0.02〜0.05em）を空けるデザインも多いので、既定の上限はそれを許し、それより広いものだけを報告します。

## 報告する内容

次のすべてに当てはまる宣言を調べます。

- セレクターが本文を対象にしている：クラス・ID・`lang` 以外の属性が付いていない `html`・`body`・`main`・`article`・`section`・`p`・`li`・`dd`・`dt`・`td`・`th`・`blockquote`・`div`・`*`・`:root`（`:where()` / `:is()` の中も含む）。見出し・キャプション（`figcaption`）・ボタン・ラベルは意図してアキ組にすることがあるので対象外です。一覧は `bodyElements` で変えられます。
- 日本語の文字列に見える（他のルールと同じ判定です）：日本語の `:lang()` / `[lang]` セレクター（`:lang(ja)`、`:lang(ja-JP)`、`:lang("ja")`、`[lang="ja-JP"]` など）、同じブロックか外側のブロックで先頭に日本語フォントを指定した `font-family` / `font`、または `assumeJapanese: true`。
- 値を em に直せる：
  - `em`、`ic`（1ic は「水」の送り幅で、日本語フォントでは 1em）、パーセント（[CSS Text 4](https://drafts.csswg.org/css-text-4/#letter-spacing-property) では文字サイズに対する割合。MDN browser-compat-data では Chrome 145・Firefox 133・Safari 17.4 から）。
  - `px`・`rem`・`pt` などは、同じブロックで同じ単位の `font-size`（または `font` ショートハンド）がある場合だけ。例：`font-size: 16px; letter-spacing: 2px` は 0.125em。

対象外：`normal`、`0`、負の値（詰め組は別の判断です）、変数、`calc()`、同じブロックから文字サイズが分からない長さ。

## オプション

### `true`

次のパターンは問題として報告します。

```css
:lang(ja) p { letter-spacing: 0.1em; }
```

```css
body { font-family: "Hiragino Sans", sans-serif; letter-spacing: 0.08em; }
```

```css
:lang(ja) p { font-size: 16px; letter-spacing: 2px; }
```

次のパターンは問題になりません。

```css
:lang(ja) p { letter-spacing: 0.04em; }
```

```css
:lang(ja) h1 { letter-spacing: 0.2em; } /* 見出しはアキ組にしてよい */
```

```css
p { letter-spacing: 0.1em; } /* 日本語の文字列ではない */
```

### `maximum: number`

許容する字間の上限（em、0〜1）。既定は `0.05`。厳密にベタ組にするなら `0`：

```json
{ "ja-typography/no-letter-spacing-on-body-text": [true, { "maximum": 0 }] }
```

### `assumeJapanese: true`

すべての宣言を日本語の文字列として扱います（日本語のページだけで使うスタイルシート向け）。

### `bodyElements: ["p", "li"]`

本文とみなす要素名（既定の一覧を置き換えます）。

### `ignoreSelectors: ["/regex/", "string"]`

対象外にするセレクター（セレクター全体と照合）：

```json
{ "ja-typography/no-letter-spacing-on-body-text": [true, { "ignoreSelectors": ["/\\.lead/"] }] }
```

## 自動修正

なし：字間をなくすとデザインが変わり、少しだけ空けたいサイトもあるので、値は選びません。
