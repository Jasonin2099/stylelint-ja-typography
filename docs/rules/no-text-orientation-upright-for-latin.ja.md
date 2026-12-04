# ja-typography/no-text-orientation-upright-for-latin

[English](./no-text-orientation-upright-for-latin.md)

縦書きのブロック全体に指定した `text-orientation: upright` を報告します。欧字や数字がすべて1字ずつ正立して縦に積まれます。オプトイン（`recommended` には入っていません）。

```css
.tategaki { writing-mode: vertical-rl; text-orientation: upright; }
/**                                                      ↑
 * 「JavaScript」「2026」が1字ずつ縦に積まれる。単語は90度回転が普通 */
```

## 理由

縦書きのモードでは、初期値の `mixed` は欧字など横書き専用の文字体系の文字を時計回りに90度回転して置き、和文の文字はそれぞれ本来の向きで置きます。`upright` は欧字も正立させ、さらに `direction` の使用値を `ltr` にし、双方向テキストの並べ替えではすべての文字を強い LTR として扱います（[CSS Writing Modes 3, 5.1 `text-orientation`](https://www.w3.org/TR/css-writing-modes-3/#text-orientation)）。

JLREQ は縦組での欧字・アラビア数字の配置方法を3つ挙げています（[JLREQ 3.2.3 縦組の和欧文混植に用いる文字](https://www.w3.org/TR/jlreq/#mixed_text_composition_in_vertical_writing_mode)）。

- 正常な向きで1字1字配置する：欧字・数字が1字の場合。頭字語（GNP など）も一般にこの方法
- 時計回りに90度回転して配置する：「文中に配置する欧字が一般の単語又は文の場合は，この方法で配置する」
- 縦中横：2桁のアラビア数字、2文字程度の欧字

ブロック全体に `upright` を指定すると、すべてが1つ目の方法になり、普通の単語や URL、桁の多い数字が縦に長く積まれます。ブロックは `mixed` のままにして、正立させたい短い部分（頭字語のクラスなど）にだけ `text-orientation: upright` を指定し、2桁の数字には `text-combine-upright: all` を使ってください（`digits` がまだ使えない理由は [`text-combine-upright-supported`](./text-combine-upright-supported.ja.md) を参照）。

欧字の単語がまったく含まれない場合や、デザインとして欧字を積みたい場合（詩のタイトルなど）は、ブロック全体の `upright` でも問題ありません。そのためこのルールはオプトインです。該当箇所は `ignoreSelectors` か無効化コメントで外してください。

対応状況：`text-orientation` の `mixed` / `upright` は Chrome 48、Firefox 41、Safari 14 から接頭辞なしで使えます（それ以前は `-webkit-text-orientation`）（MDN browser-compat-data 8.1.12）。接頭辞付きのプロパティも同じように調べます。

## 報告する場合

`text-orientation: upright`（または `-webkit-text-orientation: upright`）が、次のどちらかに当たるとき。

- 同じブロック、または外側の（入れ子の）ブロックが縦書きの `writing-mode`（`vertical-rl`、`vertical-lr`、`tb-rl` などの古い縦書きの値。`sideways-*` では `text-orientation` は効かない）を指定している。つまり縦書きのコンテナー自体に指定している。いちばん近い `writing-mode` で判断するので、入れ子の中で `writing-mode: horizontal-tb` にしていれば報告しません
- セレクターの対象が、クラス・ID・`lang` 以外の属性を持たない本文の要素（`p`、`li`、`body`、`:root`、`*` など。オプション `bodyElements`）

報告しないもの：縦書きの中のクラスやインライン要素への `upright`（`.tate .acronym`、`abbr`）、同じブロックで `text-combine-upright`（`none` 以外）を指定している場合（縦中横で横に組まれるため）。`var()` の値は判定しません。

## オプション

### `true`

問題とみなす例：

```css
.tate { writing-mode: vertical-rl; text-orientation: upright; }
```

```css
.tate { writing-mode: vertical-rl; & p { text-orientation: upright; } }
```

```css
.tate p { text-orientation: upright; }
```

問題とみなさない例：

```css
.tate { writing-mode: vertical-rl; text-orientation: mixed; }
.tate .acronym { text-orientation: upright; }
```

```css
.tcy { writing-mode: vertical-rl; text-orientation: upright; text-combine-upright: all; }
```

### `bodyElements: ["string"]`

本文とみなす要素名。既定値：`html`、`body`、`main`、`article`、`section`、`p`、`li`、`dd`、`dt`、`td`、`th`、`blockquote`、`figcaption`、`div`。

### `ignoreSelectors: ["/regex/", "string"]`

除外するセレクター。たとえば欧字を積む意図のある縦書きの詩のタイトル：

```json
{ "ja-typography/no-text-orientation-upright-for-latin": [true, { "ignoreSelectors": ["/^\\.poem/"] }] }
```

## 自動修正

できません。正立させるべきかどうかは本文次第で、スタイルシートからはわからないためです。
