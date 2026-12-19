# ja-typography/no-break-all-on-mixed-text

[English](./no-break-all-on-mixed-text.md)

日本語のテキストへの `word-break: break-all` を報告します。英単語や製品名、数字まで途中で改行されます。オプトイン（`recommended` には入っていません）。

```css
:lang(ja) .entry { word-break: break-all; }
/**                             ↑
 * 「JavaScript」が「Java」+「Script」、「2026」が「20」+「26」で行をまたぐことがある */
```

## 理由

`break-all` は欧字や数字（行分割クラス `AL`・`NU`）を漢字と同じように扱うので、どの2文字の間でも改行でき、ハイフネーションも行われません（[CSS Text 3, 5.1 `word-break`](https://www.w3.org/TR/css-text-3/#word-break-property)）。かなや漢字は `word-break: normal` のままでも文字の間で改行されるので、`break-all` で変わるのは混ざっている欧文の単語と数字だけです。CSS Text 3 は、この値が「CJK の文字が大半で、CJK 以外は短い抜粋だけのテキスト」でもよく使われると注記しています。そのためこのルールは推奨ではなくオプトインです。

JLREQ は本文についてより厳しく、「欧文の単語の文字列は，ハイフネーション可能な箇所以外で2行に分割してはならない」としています（[JLREQ 3.2.6 プロポーショナルな欧字を用いた和欧文混植処理](https://www.w3.org/TR/jlreq/#handling_of_western_text_in_japanese_text_using_proportional_western_fonts)）。

日本語のページで `break-all` を書くのは、たいてい長い URL やファイル名が狭い枠からはみ出すのを防ぐためです。それなら `overflow-wrap: anywhere` で足ります。収まる単語には触れず、ほかに収める方法がないときだけ単語の途中で改行し、ボックスが単語の幅より狭くなることも許します（[CSS Text 3, 5.4 `overflow-wrap`](https://www.w3.org/TR/css-text-3/#overflow-wrap-property)）。`overflow-wrap: break-word` でも改行はされますが、min-content の幅は小さくなりません。`overflow-wrap: anywhere` の対応状況：Chrome 80、Firefox 65、Safari 15.4（MDN browser-compat-data 8.1.12）。

```css
:lang(ja) .entry { overflow-wrap: anywhere; }
```

## 日本語の判定

このプラグインのほかのルールと同じです。セレクターに日本語の `:lang()` / `[lang]`（`:lang(ja)`、`:lang(ja-JP)`、`:lang("ja")`、`[lang="ja-JP"]` など）がある、同じブロックか外側のブロックで `font-family` / `font` の先頭に日本語フォントを指定している、または `assumeJapanese` オプションが有効なときに日本語とみなします。`-ms-word-break` も調べます。

## オプション

### `true`

問題とみなす例：

```css
:lang(ja) p { word-break: break-all; }
```

```css
body { font-family: "Hiragino Sans", sans-serif; word-break: break-all; }
```

問題とみなさない例：

```css
:lang(ja) p { overflow-wrap: anywhere; }
```

```css
/* 日本語かどうかわからない */
p { word-break: break-all; }
```

### `assumeJapanese: true | false`

日本語のページだけに使うスタイルシートで、すべての規則を日本語のテキストとして扱います。

### `ignoreSelectors: ["/regex/", "string"]`

除外するセレクター。どこで改行してもよいハッシュ値やコードなど：

```json
{ "ja-typography/no-break-all-on-mixed-text": [true, { "ignoreSelectors": ["pre", "/^\\.hash/"] }] }
```

## 自動修正

できません。`break-all` が意図したものかどうかは内容次第です。
