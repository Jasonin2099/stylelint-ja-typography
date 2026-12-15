import { testRule } from './helpers.js';

const INTER_WORD =
  'Unexpected "text-justify: inter-word" on Japanese text: it adjusts spacing at word separators only, and Japanese has none, so justified lines without spaces are not adjusted (or all the slack goes into the few spaces). JLREQ § 3.8.1 adjusts Japanese lines between characters too. Remove it (the initial value "auto" lets the browser pick a method for the language) or use "inter-character". (ja-typography/text-justify-japanese)';
const NONE =
  'Unexpected "text-justify: none" with "text-align: justify": "none" removes every justification opportunity, so the lines are not justified. CSS Text 3 § 6.4 intends "none" for user stylesheets; remove one of the two. (ja-typography/text-justify-japanese)';

testRule({
  ruleName: 'ja-typography/text-justify-japanese',
  config: true,
  accept: [
    { code: ':lang(ja) p { text-align: justify; }', description: 'initial value auto' },
    { code: ':lang(ja) p { text-align: justify; text-justify: auto; }' },
    { code: ':lang(ja) p { text-align: justify; text-justify: inter-character; }' },
    { code: ':lang(ja) p { text-justify: var(--tj); }' },
    { code: 'p { text-align: justify; text-justify: inter-word; }', description: 'not known to be Japanese' },
    { code: ':lang(en) p { text-align: justify; text-justify: inter-word; }' },
    { code: ':lang(ja) p { text-justify: none; }', description: 'none without justify in the same block' },
    { code: 'p { text-align: start; text-justify: none; }' },
  ],
  reject: [
    { code: ':lang(ja) p { text-align: justify; text-justify: inter-word; }', message: INTER_WORD },
    { code: '[lang="ja"] .entry { text-justify: INTER-WORD !important; }', description: 'inherited later' },
    { code: 'body { font-family: "Hiragino Sans", sans-serif; text-align: justify; text-justify: inter-word; }' },
    { code: 'body { font-family: "Noto Sans JP", sans-serif; & .entry { text-justify: inter-word; } }', description: 'Japanese font on an enclosing block' },
    { code: 'p { text-align: justify; text-justify: none; }', message: NONE, description: 'none is checked in any language' },
    { code: ':lang(ja) p { text-justify: none; text-align: JUSTIFY; }', message: NONE },
  ],
});

testRule({
  ruleName: 'ja-typography/text-justify-japanese',
  config: [true, { assumeJapanese: true, ignoreSelectors: ['/^\\.en-/'] }],
  accept: [{ code: '.en-summary { text-justify: inter-word; }' }],
  reject: [{ code: '.entry { text-align: justify; text-justify: inter-word; }' }],
});
