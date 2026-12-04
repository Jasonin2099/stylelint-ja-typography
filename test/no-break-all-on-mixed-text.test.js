import { testRule } from './helpers.js';

const MSG =
  'Unexpected "word-break: break-all" on Japanese text: it also splits Latin words and numbers between any two letters, while JLREQ § 3.2.6 breaks a Western word only where it can be hyphenated. To stop long words and URLs from overflowing, use "overflow-wrap: anywhere", which breaks a word only when it does not fit. (ja-typography/no-break-all-on-mixed-text)';

testRule({
  ruleName: 'ja-typography/no-break-all-on-mixed-text',
  config: true,
  accept: [
    { code: 'p { word-break: break-all; }', description: 'not known to be Japanese' },
    { code: ':lang(ja) p { word-break: normal; overflow-wrap: anywhere; }' },
    { code: ':lang(ja) p { word-break: keep-all; overflow-wrap: anywhere; }' },
    { code: ':lang(ja) p { word-break: var(--wb); }' },
    { code: ':lang(en) p { word-break: break-all; }' },
    { code: '.code { font-family: monospace; word-break: break-all; }' },
  ],
  reject: [
    { code: ':lang(ja) p { word-break: break-all; }', message: MSG },
    { code: '[lang="ja"] .entry { word-break: BREAK-ALL !important; }' },
    { code: 'body { font-family: "Hiragino Sans", sans-serif; word-break: break-all; }' },
    { code: 'body { font-family: "Noto Sans JP", sans-serif; & .entry { word-break: break-all; } }', description: 'Japanese font on an enclosing block' },
    { code: ':lang(ja) p { -ms-word-break: break-all; word-break: break-all; }', warnings: 2 },
  ],
});

testRule({
  ruleName: 'ja-typography/no-break-all-on-mixed-text',
  config: [true, { assumeJapanese: true, ignoreSelectors: ['/^\\.hash/', 'pre'] }],
  accept: [{ code: '.hash { word-break: break-all; }' }, { code: 'pre { word-break: break-all; }' }],
  reject: [{ code: 'p { word-break: break-all; }' }, { code: '.entry { word-break: break-all; }' }],
});
