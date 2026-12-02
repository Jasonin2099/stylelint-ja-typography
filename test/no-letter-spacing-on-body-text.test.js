import { testRule } from './helpers.js';

const ruleName = 'ja-typography/no-letter-spacing-on-body-text';

testRule({
  ruleName,
  config: true,
  accept: [
    { code: ':lang(ja) p { letter-spacing: normal; }' },
    { code: ':lang(ja) p { letter-spacing: 0; }' },
    { code: ':lang(ja) p { letter-spacing: 0.05em; }', description: 'slight tracking up to the default maximum' },
    { code: ':lang(ja) p { letter-spacing: .04ic; }', description: 'ic' },
    { code: ':lang(ja) p { letter-spacing: 5%; }', description: 'percentage of the font size' },
    { code: ':lang(ja) p { font-size: 20px; letter-spacing: 1px; }', description: 'px with px font size' },
    { code: ':lang(ja) p { letter-spacing: 2px; }', description: 'px without a font size: unknown' },
    { code: ':lang(ja) p { font-size: 1rem; letter-spacing: 2px; }', description: 'different units: unknown' },
    { code: ':lang(ja) p { letter-spacing: -0.02em; }', description: 'negative (tsumegumi) is not this rule' },
    { code: ':lang(ja) p { letter-spacing: var(--tracking); }' },
    { code: ':lang(ja) p { letter-spacing: calc(0.1em + 1px); }' },
    { code: ':lang(ja) h1 { letter-spacing: 0.2em; }', description: 'headings may use spaced setting' },
    { code: ':lang(ja) .c-label { letter-spacing: 0.1em; }', description: 'component class' },
    { code: ':lang(ja) figcaption { letter-spacing: 0.25em; }', description: 'short captions may use spaced setting' },
    { code: 'p { letter-spacing: 0.1em; }', description: 'not Japanese' },
    { code: 'p { font-family: Georgia, "Noto Serif JP"; letter-spacing: 0.1em; }', description: 'Latin font first' },
  ],
  reject: [
    {
      code: ':lang(ja) p { letter-spacing: 0.1em; }',
      message:
        'Letter spacing "0.1em" (0.1em) on Japanese body text is wider than 0.05em. JLREQ § 2.1.3 sets running kanji and kana solid (ベタ組) and keeps spaced setting (アキ組) for short headings; extra tracking takes the text off its one-em character grid. (ja-typography/no-letter-spacing-on-body-text)',
    },
    { code: 'body { font-family: "Hiragino Sans", sans-serif; letter-spacing: 0.08em; }' },
    { code: 'html:lang(ja) { letter-spacing: 10%; }' },
    { code: '[lang="ja"] li { letter-spacing: 0.1ic; }' },
    { code: ':lang(ja) p { font-size: 16px; letter-spacing: 2px; }', description: 'px / px = 0.125' },
    { code: ':lang(ja) p { font: 16px/1.8 "Noto Sans JP"; letter-spacing: 1.6px; }', description: 'font size from the shorthand' },
    { code: ':where(p, li):lang(ja) { letter-spacing: .1em !important; }' },
    { code: ':lang(ja) P { LETTER-SPACING: 0.2EM; }', description: 'case-insensitive' },
  ],
});

testRule({
  ruleName,
  config: [true, { maximum: 0, assumeJapanese: true, bodyElements: ['p'], ignoreSelectors: ['/^\\.lead/'] }],
  accept: [
    { code: 'p { letter-spacing: 0; }' },
    { code: 'li { letter-spacing: 0.1em; }', description: 'not in bodyElements' },
    { code: '.lead p { letter-spacing: 0.1em; }', description: 'ignored selector' },
  ],
  reject: [
    { code: 'p { letter-spacing: 0.02em; }', description: 'strict solid setting' },
    { code: 'main p { letter-spacing: 1%; }' },
  ],
});
