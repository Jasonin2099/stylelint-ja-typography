import { testRule } from './helpers.js';

const ruleName = 'ja-typography/line-height-japanese-minimum';

testRule({
  ruleName,
  config: true,
  accept: [
    { code: ':lang(ja) p { line-height: 1.5; }' },
    { code: ':lang(ja) p { line-height: 1.8; }' },
    { code: ':lang(ja) p { line-height: 175%; }', description: 'percentage' },
    { code: ':lang(ja) p { line-height: 1.6em; }', description: 'em' },
    { code: ':lang(ja) p { line-height: 2ic; }', description: 'ic' },
    { code: ':lang(ja) p { font-size: 16px; line-height: 24px; }', description: 'px with px font size' },
    { code: ':lang(ja) p { line-height: 20px; }', description: 'px without a font size: unknown' },
    { code: ':lang(ja) p { font-size: 1rem; line-height: 20px; }', description: 'different units: unknown' },
    { code: ':lang(ja) p { line-height: normal; }', description: 'normal depends on the font' },
    { code: ':lang(ja) p { line-height: var(--lh); }' },
    { code: ':lang(ja) p { line-height: calc(1em + 4px); }' },
    { code: ':lang(ja) h1 { line-height: 1.2; }', description: 'headings are not body text' },
    { code: ':lang(ja) .c-button { line-height: 1; }', description: 'UI component class' },
    { code: 'p { line-height: 1.2; }', description: 'not Japanese' },
    { code: 'p { font-family: Georgia, "Noto Serif JP"; line-height: 1.3; }', description: 'Latin font first' },
    { code: ':lang(ja) p { font: 16px/1.7 "Noto Sans JP", sans-serif; }' },
    { code: ':lang(ja) p { font: bold 16px "Noto Sans JP"; }', description: 'shorthand without line height' },
  ],
  reject: [
    {
      code: ':lang(ja) p { line-height: 1.3; }',
      message:
        'Line height "1.3" (1.3 × the font size) is below 1.5 on Japanese body text. JLREQ § 2.4.2 sets the line gap of running text between half an em and one em (line-height 1.5–2); a tighter gap makes lines of solid kanji and kana hard to follow. (ja-typography/line-height-japanese-minimum)',
    },
    { code: 'body { font-family: "Hiragino Sans", sans-serif; line-height: 1.4; }' },
    { code: 'html:lang(ja) { line-height: 120%; }' },
    { code: '[lang="ja"] li { line-height: 1.2em; }' },
    { code: ':lang(ja) p { font-size: 16px; line-height: 20px; }', description: 'px / px = 1.25' },
    { code: ':lang(ja) p { font: 14px/20px "Noto Sans JP"; }', description: 'font shorthand' },
    { code: ':lang(ja) p { font: 1rem/1.2 "Noto Sans JP"; }' },
    { code: ':where(p, li):lang(ja) { line-height: 1.25 !important; }' },
  ],
});

testRule({
  ruleName,
  config: [true, { minimum: 1.7, assumeJapanese: true, bodyElements: ['p'], ignoreSelectors: ['/^\\.legal/'] }],
  accept: [
    { code: 'p { line-height: 1.75; }' },
    { code: 'li { line-height: 1.2; }', description: 'not in bodyElements' },
    { code: '.legal p { line-height: 1.4; }', description: 'ignored selector' },
  ],
  reject: [
    { code: 'p { line-height: 1.6; }', description: 'below the custom minimum' },
    { code: 'main p { line-height: 1.5; }' },
  ],
});
