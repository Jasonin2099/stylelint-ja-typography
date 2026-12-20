# ja-typography/text-justify-japanese

[English](./text-justify-japanese.md)

日本語のテキストへの `text-justify: inter-word` と、`text-align: justify` と同じブロックにある `text-justify: none` を報告します。`recommended` に入っています。

```css
:lang(ja) .entry { text-align: justify; text-justify: inter-word; }
/**                                                    ↑
 * 英文向けによく使われる指定。空白のない日本語の行は両端がそろわない */
```

## 理由

`text-justify` は両端揃えの行をどう埋めるかを選びます（[CSS Text 3, 6.4 `text-justify`](https://www.w3.org/TR/css-text-3/#text-justify-property)）。

- `inter-word` は「単語の区切り（word separator）だけで間隔を調整」し、仕様は「英語や韓国語のように空白で単語を区切る言語」向けとしています。日本語には単語の区切りがないので、かなと漢字だけの行には空ける場所がなく両端がそろいません。空白が1つある行では、その1か所に余りがすべて入ります。
- `auto`（初期値）はブラウザに任せます。仕様は、単語の区切りと CJK の文字間の両方を空ける折衷案か、言語がわかる場合は JLREQ に沿った方法を例に挙げています。
- `inter-character` はすべての文字の間を調整します（欧文の単語の中も含む）。

JLREQ：「欧文組版の場合のjustificationは，主に単語間の空き量（語間）を増減して1行の行長をそろえるのに対し，日本語組版では，欧文間隔（cl-26）だけでなく，以下に述べるように多くの箇所を調整に利用している」（[JLREQ 3.8.1 行の調整処理の必要性](https://www.w3.org/TR/jlreq/#necessity_for_line_adjustment)）。

`text-align: justify; text-justify: inter-word;` は英文向けに広くコピーされている指定です。日本語のページでは `text-justify` の行を消してください（すべての文字間を均等に空けたいなら `inter-character`）。

`text-justify: none` は「テキストの中に両端揃えの調整箇所がない」という意味で、仕様は「読みやすさやアクセシビリティのためのユーザースタイルシート向け」と注記しています。同じブロックの `text-align: justify` と打ち消し合うので、この組み合わせは言語にかかわらず報告します。`none` だけの指定（リーダーモード用のリセットなど）は報告しません。

`text-align: justify` のたびに `text-justify` を書くことは求めません。日本語には `auto` で足ります。

`text-justify` の対応状況：Firefox 55、Chrome / Edge 145。Safari は未対応（宣言は無視される）なので、影響するのは Chrome と Firefox です（MDN browser-compat-data 8.1.13）。古い値は Stylelint 本体が扱います。`distribute` は `declaration-property-value-keyword-no-deprecated`（`inter-character` に修正）、`inter-ideograph` / `inter-cluster` は `declaration-property-value-no-unknown` で報告されます。

## 日本語の判定

`inter-word` については、このプラグインのほかのルールと同じです。セレクターに日本語の `:lang()` / `[lang]`（`:lang(ja)`、`:lang(ja-JP)`、`:lang("ja")`、`[lang="ja-JP"]` など）がある、同じブロックか外側のブロックで `font-family` / `font` の先頭に日本語フォントを指定している、または `assumeJapanese` オプションが有効なときに日本語とみなします。`text-justify` は継承されるので、同じブロックに `text-align: justify` がなくても `inter-word` を報告します。

## オプション

### `true`

問題とみなす例：

```css
:lang(ja) p { text-align: justify; text-justify: inter-word; }
```

```css
p { text-align: justify; text-justify: none; }
```

問題とみなさない例：

```css
:lang(ja) p { text-align: justify; }
```

```css
:lang(ja) p { text-align: justify; text-justify: inter-character; }
```

```css
/* 日本語かどうかわからない */
p { text-align: justify; text-justify: inter-word; }
```

### `assumeJapanese: true | false`

日本語のページだけに使うスタイルシートで、すべての規則を日本語のテキストとして扱います。

### `ignoreSelectors: ["/regex/", "string"]`

除外するセレクター。日本語のページの中の英文の要約など：

```json
{ "ja-typography/text-justify-japanese": [true, { "ignoreSelectors": ["/^\\.en-/"] }] }
```

## 自動修正

できません。指定を消すか `inter-character` にするかはデザインの判断です。
