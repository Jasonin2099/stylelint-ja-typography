# stylelint-ja-typography

[English](./README.md)

[![CI](https://github.com/Jasonin2099/stylelint-ja-typography/actions/workflows/ci.yml/badge.svg)](https://github.com/Jasonin2099/stylelint-ja-typography/actions/workflows/ci.yml)

**日本語**の文字組みに関する CSS のよくある間違いを見つける [Stylelint](https://stylelint.io/) のルール集です。本文への `palt`、漢字が傾く「斜体」、`keep-all` によるはみ出し、禁則処理が効かなくなる `line-break: anywhere`、古い `tb-rl` の縦書き指定などを検出します。

各ルールのドキュメントには、根拠となる CSS の仕様や JLREQ（日本語組版処理の要件）へのリンクがあります。自動修正に対応したルールもあります。

## インストール

```sh
npm install --save-dev stylelint stylelint-ja-typography
```

Node.js 22 以上と、Stylelint 16.17 以上・17・18 に対応しています。

> まだ npm には公開していません。最初のリリースまでは GitHub からインストールしてください。
> `npm install --save-dev github:Jasonin2099/stylelint-ja-typography`

## 使い方

推奨設定を使う場合：

```json
{
  "extends": ["stylelint-ja-typography/recommended"]
}
```

ルールを個別に選ぶ場合：

```json
{
  "plugins": ["stylelint-ja-typography"],
  "rules": {
    "ja-typography/no-palt-on-body-text": true,
    "ja-typography/no-synthetic-italic": [true, { "assumeJapanese": true }]
  }
}
```

## ルール一覧

🔧 = `stylelint --fix` で修正できる。✅ = `recommended` で有効。✅ のないルールはオプトインです。

| ルール | 内容 | |
| --- | --- | --- |
| [font-feature-settings-keep-inherited](docs/rules/font-feature-settings-keep-inherited.ja.md) | 継承した `palt` / `vpal` などを打ち消す `font-feature-settings`（または `font` 一括指定）を報告（このプロパティはマージされない） | ✅ |
| [hanging-punctuation-japanese](docs/rules/hanging-punctuation-japanese.ja.md) | 日本語のテキストへの `hanging-punctuation: first` / `last` / `force-end` を報告（JLREQ のぶら下げは句読点だけ、収まらないときだけ＝`allow-end`） | |
| [keep-all-needs-overflow-wrap](docs/rules/keep-all-needs-overflow-wrap.ja.md) | `word-break: keep-all` には `overflow-wrap: anywhere` を付け、スペースのない日本語でも改行できるようにする | ✅ |
| [line-height-japanese-minimum](docs/rules/line-height-japanese-minimum.ja.md) | 日本語の本文で 1.5（変更可）未満の `line-height` を報告（JLREQ は行間を二分アキ〜全角アキとする） | |
| [no-break-all-on-mixed-text](docs/rules/no-break-all-on-mixed-text.ja.md) | 日本語のテキストへの `word-break: break-all` を報告（英単語や数字まで途中で改行される。はみ出し対策なら `overflow-wrap: anywhere`） | |
| [no-letter-spacing-on-body-text](docs/rules/no-letter-spacing-on-body-text.ja.md) | 日本語の本文で 0.05em（変更可）より広い `letter-spacing` を報告（JLREQ は本文をベタ組、アキ組は字数の少ない見出しなどとする） | |
| [no-line-break-anywhere](docs/rules/no-line-break-anywhere.ja.md) | 禁則処理が効かなくなる `line-break: anywhere` を禁止 | ✅ |
| [no-localized-name-in-local](docs/rules/no-localized-name-in-local.ja.md) | `@font-face` の `local()` に日本語のフォント名を書かない（照合されるのは PostScript 名と米国英語のフルネームだけ） | ✅ |
| [no-ms-gothic-first](docs/rules/no-ms-gothic-first.ja.md) | ＭＳ ゴシック・ＭＳ 明朝がいまの日本語フォントより前にあるものを報告（Windows では日本語がすべて 1 ウェイトの Windows 3.1 時代の画面用フォントになる） | |
| [no-obsolete-writing-mode](docs/rules/no-obsolete-writing-mode.ja.md) | `tb-rl`・`lr-tb` などの古い値を `vertical-rl`・`horizontal-tb` に置き換える | ✅ 🔧 |
| [no-palt-on-body-text](docs/rules/no-palt-on-body-text.ja.md) | 本文への `palt`・`pkna` を禁止（本文はベタ組みが原則） | ✅ |
| [no-synthetic-italic](docs/rules/no-synthetic-italic.ja.md) | 字形を傾けて合成される日本語の斜体を禁止 | ✅ |
| [no-text-orientation-upright-for-latin](docs/rules/no-text-orientation-upright-for-latin.ja.md) | 縦書きのブロック全体や本文への `text-orientation: upright` を報告（欧字の単語が1字ずつ積まれる。JLREQ は単語を90度回転し、正立は短い部分だけ） | |
| [palt-vpal-match-writing-mode](docs/rules/palt-vpal-match-writing-mode.ja.md) | 縦書きでは `vpal`・`vhal`、横書きでは `palt`・`halt` を使う | ✅ 🔧 |
| [prefer-font-kerning](docs/rules/prefer-font-kerning.ja.md) | `font-feature-settings` の `"kern"`・`"vkrn"` の代わりに `font-kerning` を使う | ✅ 🔧 |
| [prefer-font-variant-east-asian](docs/rules/prefer-font-variant-east-asian.ja.md) | `font-feature-settings` の `"pwid"`・`"jp78"`・`"ruby"` などの代わりに `font-variant-east-asian` を使う | ✅ 🔧 |
| [ruby-position-vertical](docs/rules/ruby-position-vertical.ja.md) | 縦書きでルビを親文字の左側に付けてしまう `ruby-position: under` を禁止 | ✅ |
| [text-autospace-initial-value](docs/rules/text-autospace-initial-value.ja.md) | 仕様（`normal`）と全ブラウザー（`no-autospace`）で食い違う初期値に行き着く `text-autospace: initial` / `revert` を報告（`requireOnRoot` では、日本語のルートがこの値を一度も設定していない場合も） | |
| [text-combine-upright-supported](docs/rules/text-combine-upright-supported.ja.md) | 未対応の `text-combine-upright: digits` や古い `-webkit-text-combine` を報告 | ✅ 🔧 |
| [text-emphasis-position-japanese](docs/rules/text-emphasis-position-japanese.ja.md) | 日本語の圏点を下（横組）や左（縦組）に付けてしまう `text-emphasis-position: under` / `left` を禁止 | ✅ |
| [text-justify-japanese](docs/rules/text-justify-japanese.ja.md) | 日本語のテキストへの `text-justify: inter-word`（単語の区切りがないので両端がそろわない）と、`text-align: justify` と同じブロックの `text-justify: none` を報告 | ✅ |
| [text-spacing-trim-value](docs/rules/text-spacing-trim-value.ja.md) | ブラウザーが無視する `text-spacing-trim` の値を報告（フォールバックなしの未実装値 `trim-both`・`trim-all`・`auto`、編集者草案のみの位置別キーワード、削除済み・別プロパティの値） | ✅ |

## あわせて有効にしたい Stylelint 本体のルール

日本語向けの古い CSS の一部は Stylelint 本体がすでに検出するので、このプラグインでは重ねて扱いません。下の2つは `stylelint-config-recommended` 19（したがって `stylelint-config-standard` 41）で有効になっています。どちらも使っていない場合は、このプラグインの `recommended` と並べて有効にしてください。

| 本体のルール | 検出するもの |
| --- | --- |
| `declaration-property-value-keyword-no-deprecated` | `text-orientation: sideways-right`（→ `sideways`）、`text-justify: distribute`（→ `inter-character`）、`word-break: break-word` |
| `property-no-deprecated` | `ime-mode` |

```json
{
  "extends": ["stylelint-ja-typography/recommended"],
  "rules": {
    "declaration-property-value-keyword-no-deprecated": true,
    "property-no-deprecated": true
  }
}
```

## 「日本語のテキスト」の判定

CSS だけではページの言語はわかりません。日本語にだけ当てはまるルール（`no-synthetic-italic` など）は、次のどれかに当てはまる宣言を日本語として扱います。

- セレクターに日本語の `:lang()` か `lang` 属性がある（`:lang(ja)`、`:lang(ja-JP)`、`:lang("ja")`、`:lang(en, ja)`、`[lang="ja-JP"]`、`[lang|="ja"]` など）
- 同じブロック（または入れ子の外側のブロック）で、`font-family`／`font` の最初のフォントが日本語フォント
- ルールの `assumeJapanese` オプションが `true`

日本語向けのセレクターに `:lang(ja)` を付けておくことは、それ自体よい習慣です。ブラウザーもフォントの選択や改行の判断に言語を使います。

## 関連プロジェクト

このプラグインは CSS を**検査する**だけで、スタイルは提供しません。よい初期値を提供する次のプロジェクトと組み合わせて使うことを想定しています。

- [jp-typeset](https://github.com/P4suta/jp-typeset)：日本語組版向けの CSS プリセット。スタイルはこちらで用意し、あとから書いた上書きでそれを崩していないかをこのプラグインで確認できます。
- [kiso.css](https://github.com/tak-dcxi/kiso.css)：日本のサイトを想定したリセット CSS。
- [BudouX](https://github.com/google/budoux)：日本語の文節改行。`word-break: keep-all` と組み合わせて使います（[keep-all-needs-overflow-wrap](docs/rules/keep-all-needs-overflow-wrap.ja.md) 参照）。
- [YakuHanJP](https://github.com/qrac/yakuhanjp)：約物を半角にしたフォント。約物だけを詰めたい場合の `palt` の代わりになります。
- [mojikumi](https://github.com/houkanshan/mojikumi)：OpenType のカーニングで約物を詰める実装。
- [textlint](https://textlint.github.io/) と日本語向けのルールプリセット：文章そのものを検査します。このプラグインは文章は検査しません。

## コントリビュート

アイデアやルールの提案を歓迎します。[CONTRIBUTING.md](CONTRIBUTING.md) と、予定しているルールをまとめた [ROADMAP](ROADMAP.md) をご覧ください。

## ライセンス

[MIT](LICENSE)
