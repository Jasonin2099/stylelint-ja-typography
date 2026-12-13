import { testRule } from './helpers.js';

testRule({
  ruleName: 'ja-typography/no-localized-name-in-local',
  config: true,
  accept: [
    { code: '@font-face { font-family: "Yu Gothic M"; src: local("Yu Gothic Medium"), local("YuGothic-Medium"); }' },
    { code: '@font-face { font-family: JP; src: local(HiraKakuProN-W3), local(Meiryo), url(a.woff2) format("woff2"); }' },
    { code: '@font-face { font-family: JP; src: local(Hiragino Sans W3); }', description: 'unquoted English name' },
    { code: '@font-face { font-family: "游ゴシック M"; src: local("Yu Gothic Medium"); }', description: 'the new family name may be Japanese' },
    { code: 'p { font-family: "游ゴシック", "ヒラギノ角ゴシック", sans-serif; }', description: 'font-family matches localized family names (CSS Fonts 4 § 5.1)' },
    { code: '@font-face { font-family: JP; src: url("游ゴシック.woff2"); }', description: 'url() is not local()' },
    { code: '@font-face { font-family: JP; src: local(var(--jp)); }' },
  ],
  reject: [
    {
      code: '@font-face { font-family: "Yu Gothic M"; src: local("游ゴシック Medium"); }',
      message:
        'Unexpected localized font name "游ゴシック Medium" in local(): CSS Fonts 4 matches local() only against the PostScript name and the US English full name, so a conforming browser skips it. Use local("Yu Gothic Medium"), local("YuGothic-Medium") instead. (ja-typography/no-localized-name-in-local)',
    },
    {
      code: '@font-face { font-family: G; src: local("ＭＳ Ｐゴシック"); }',
      message:
        'Unexpected localized font name "ＭＳ Ｐゴシック" in local(): CSS Fonts 4 matches local() only against the PostScript name and the US English full name, so a conforming browser skips it. Use local("MS PGothic"), local("MS-PGothic") instead. (ja-typography/no-localized-name-in-local)',
    },
    {
      code: '@font-face { font-family: G; src: local(ヒラギノ角ゴシック W6), local(HiraginoSans-W6); }',
      description: 'unquoted name, even next to the PostScript name',
      message:
        'Unexpected localized font name "ヒラギノ角ゴシック W6" in local(): CSS Fonts 4 matches local() only against the PostScript name and the US English full name, so a conforming browser skips it. Use local("Hiragino Sans W6"), local("HiraginoSans-W6") instead. (ja-typography/no-localized-name-in-local)',
    },
    {
      code: '@font-face { font-family: G; src: local("ヒラギノ角ゴ ProN W3"), local("メイリオ"), url(g.woff2); }',
      warnings: 2,
    },
    {
      code: '@font-face { font-family: G; src: local("源ノ角ゴシック JP Regular"); }',
      description: 'unknown font: generic suggestion',
      message:
        'Unexpected localized font name "源ノ角ゴシック JP Regular" in local(): CSS Fonts 4 matches local() only against the PostScript name and the US English full name, so a conforming browser skips it. Use the US English full name and the PostScript name instead. (ja-typography/no-localized-name-in-local)',
    },
    {
      code: '@FONT-FACE { font-family: G; SRC: LOCAL("游ゴシック Bold"); }',
      description: 'case-insensitive at-rule, property and function',
    },
  ],
});

testRule({
  ruleName: 'ja-typography/no-localized-name-in-local',
  config: [true, { ignoreFonts: ['けいふぉんと', '/^自作/'] }],
  accept: [
    { code: '@font-face { font-family: K; src: local("けいふぉんと"); }' },
    { code: '@font-face { font-family: K; src: local("自作明朝 Regular"); }' },
  ],
  reject: [{ code: '@font-face { font-family: K; src: local("游明朝 Regular"); }' }],
});
