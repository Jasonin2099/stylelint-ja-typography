import { testRule } from './helpers.js';

const msg = (font) =>
  `Unexpected "${font}" before any current Japanese font: on Windows it is the first family with Japanese glyphs, so it is used for all Japanese text and the fonts after it are never reached. It has a single weight (bold is synthesized). List a current font first (e.g. "Yu Gothic", "Meiryo", "BIZ UDPGothic") and keep "${font}" as a late fallback. (ja-typography/no-ms-gothic-first)`;

testRule({
  ruleName: 'ja-typography/no-ms-gothic-first',
  config: true,
  accept: [
    { code: 'body { font-family: "Yu Gothic", YuGothic, Meiryo, "MS PGothic", sans-serif; }', description: 'MS font as a late fallback' },
    { code: 'body { font-family: "Hiragino Sans", "BIZ UDPGothic", "ＭＳ Ｐゴシック", sans-serif; }' },
    { code: 'body { font-family: "Noto Sans JP", "MS PGothic", sans-serif; }', description: 'a web font or other Japanese font first' },
    { code: 'body { font-family: Helvetica, Arial, sans-serif, "MS PGothic"; }', description: 'generic family first: never reached anyway' },
    { code: 'body { font-family: system-ui, "MS Gothic"; }' },
    { code: 'code, pre { font-family: "MS Gothic", monospace; }', description: 'fixed-pitch font for code' },
    { code: 'body { font: 16px/1.8 "Yu Gothic", "MS PGothic", sans-serif; }' },
    { code: '@font-face { font-family: "MS Gothic"; src: url(a.woff2); }', description: '@font-face declares its own family name' },
    { code: 'body { font-family: var(--jp-font); }' },
    { code: 'body { font: menu; }' },
  ],
  reject: [
    {
      code: 'body { font-family: "MS PGothic", sans-serif; }',
      message: msg('MS PGothic'),
    },
    {
      code: 'body { font-family: "Hiragino Kaku Gothic ProN", "ヒラギノ角ゴ ProN W3", "ＭＳ Ｐゴシック", sans-serif; }',
      description: 'macOS-only fonts first: Windows still finds MS PGothic first',
      message: msg('ＭＳ Ｐゴシック'),
    },
    {
      code: 'body { font-family: Verdana, -apple-system, BlinkMacSystemFont, "MS UI Gothic", Meiryo, sans-serif; }',
      message: msg('MS UI Gothic'),
    },
    {
      code: "h1 { font: bold 2rem/1.4 'ＭＳ 明朝', 'Yu Mincho', serif; }",
      description: 'font shorthand, Mincho',
      message: msg('ＭＳ 明朝'),
    },
    { code: 'p { font-family: MS  PMincho, serif; }', description: 'unquoted, extra space', message: msg('MS PMincho') },
    { code: 'p { font-family: "YuGothic", "MS Gothic"; }', description: 'macOS name of Yu Gothic only' },
  ],
});

testRule({
  ruleName: 'ja-typography/no-ms-gothic-first',
  config: [true, { ignoreMonospace: false }],
  reject: [{ code: 'code { font-family: "MS Gothic", monospace; }' }],
});

testRule({
  ruleName: 'ja-typography/no-ms-gothic-first',
  config: [true, { ignoreSelectors: ['.legacy-form', '/^\\.win9x/'] }],
  accept: [
    { code: '.legacy-form { font-family: "MS PGothic"; }' },
    { code: '.win9x-panel { font-family: "MS UI Gothic"; }' },
  ],
  reject: [{ code: '.modern { font-family: "MS PGothic"; }' }],
});
