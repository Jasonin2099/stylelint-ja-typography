# ja-typography/hanging-punctuation-japanese

[English](./hanging-punctuation-japanese.md)

日本語のぶら下げ組に合わない `hanging-punctuation` のキーワード（`first`・`last`・`force-end`）を報告します。`allow-end` は報告しません。オプトイン（`recommended` には入っていません）。

```css
:lang(ja) p { hanging-punctuation: first force-end; }
/**                                ↑     ↑
 * 段落先頭の全角スペースの字下げが枠の外に出る。収まる「。」までぶら下がる */
```

## 理由

JLREQ でぶら下げるのは句点類（cl-06）と読点類（cl-07）だけで、それも行頭禁則で次の行頭に送らなければならない場合に限ります。「ぶら下げ組は，句点類（cl-06）及び読点類（cl-07）に限り，版面に接して，指定の行長よりはみ出して配置する方法」であり、「行末の18字目に配置できる場合は，そのまま配置する．DTPなどでは，このような句読点を3行目のようにぶら下げ組にする処理を行っている例があるが，不必要な処理といえよう」としています（[JLREQ 3.8.2 詰める処理と空ける処理](https://www.w3.org/TR/jlreq/#reduction_and_addition_of_intercharacter_space)、2.5.1 も参照）。

CSS のキーワード（[CSS Text 3, 8.2.1 `hanging-punctuation`](https://www.w3.org/TR/css-text-3/#hanging-punctuation-property)）：

- `allow-end`：行末の句読点（`、` `。` `，` `．` を含む）を、収まらないときだけぶら下げる。JLREQ のぶら下げ組にあたります。報告しません。
- `force-end`：行末の句読点を、収まる場合でも常にぶら下げる。報告します。
- `first`：最初の行の先頭にある始め括弧類・引用符**と和字間隔（U+3000）**をぶら下げる。日本語の段落は全角スペースで字下げすることが多く（JLREQ 3.5.1 は全角アキが原則）、`first` ではそのスペースが枠の外に出て字下げがなくなり、先頭の「「」も余白にはみ出します。報告します。
- `last`：最後の行の末尾の終わり括弧類・引用符（「。」の後の「」」など）をぶら下げる。JLREQ は括弧をぶら下げません。報告します。

## ブラウザーの対応

`hanging-punctuation` を実装しているのは Safari だけです（Safari 10、`force-end` は 16.4 から。MDN browser-compat-data 8.1.12）。Chrome と Firefox は無視するので、`allow-end` を書いても単にぶら下がらないだけで害はありません。ぶら下げた約物は行ボックスの外に置かれます。CSS Text 3 は「ブロックコンテナーに十分なパディングがないと、hanging-punctuation がはみ出しを起こすことがある」と注記しているので、`overflow: hidden` のボックスでは行末側にパディングを残してください。

## 日本語の判定

このプラグインのほかのルールと同じです。セレクターに日本語の `:lang()` / `[lang]`（`:lang(ja)`、`:lang(ja-JP)`、`:lang("ja")`、`[lang="ja-JP"]` など）がある、同じブロックか外側のブロックで `font-family` / `font` の先頭に日本語フォントを指定している、または `assumeJapanese` オプションが有効なときに日本語とみなします。変数を使った値は調べません。

## オプション

### `true`

次のパターンは問題として報告されます。

```css
:lang(ja) p { hanging-punctuation: first; }
```

```css
:lang(ja) p { hanging-punctuation: force-end; }
```

```css
/* first と last の2件 */
:lang(ja) p { hanging-punctuation: first allow-end last; }
```

次のパターンは問題として報告され*ません*。

```css
:lang(ja) p { hanging-punctuation: allow-end; }
```

```css
/* 日本語と判定できない：英文の引用符はぶら下げてよい */
blockquote { hanging-punctuation: first last; }
```

### `assumeJapanese: true | false`

日本語のページだけで使うスタイルシート向けに、すべてのルールを日本語のテキストとして扱います。

### `ignore: ["first", "last", "force-end"]`

報告しないキーワード。たとえば `force-end` を意図して使っている場合：

```json
{ "ja-typography/hanging-punctuation-japanese": [true, { "ignore": ["force-end"] }] }
```

### `ignoreSelectors: ["/regex/", "string"]`

調べないセレクター。日本語のページ内の英文の引用など。

## 自動修正

できません。`force-end` を `allow-end` に変えると行末の位置が変わり、`first` / `last` を外すと欧文の引用符で困る場合があります。
