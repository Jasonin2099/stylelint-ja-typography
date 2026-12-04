import { testRule } from './helpers.js';

const MSG =
  'Unexpected "text-orientation: upright" on a vertical text block: every Latin word and number in it is stacked letter by letter. JLREQ § 3.2.3 rotates words and sentences (the default "mixed"); set upright only on short runs such as acronyms, and use text-combine-upright for two-digit numbers. (ja-typography/no-text-orientation-upright-for-latin)';

testRule({
  ruleName: 'ja-typography/no-text-orientation-upright-for-latin',
  config: true,
  accept: [
    { code: '.tate { writing-mode: vertical-rl; text-orientation: mixed; }' },
    { code: '.tate { writing-mode: vertical-rl; }' },
    { code: '.tate { writing-mode: vertical-rl; } .tate .acronym { text-orientation: upright; }', description: 'short run inside vertical text' },
    { code: 'abbr { text-orientation: upright; }', description: 'inline element, not body text' },
    { code: '.v { writing-mode: horizontal-tb; text-orientation: upright; }', description: 'horizontal block' },
    { code: '.v { writing-mode: vertical-rl; writing-mode: horizontal-tb; text-orientation: upright; }', description: 'last writing-mode wins' },
    { code: '.v { writing-mode: vertical-rl; text-orientation: sideways; }' },
    { code: '.v { writing-mode: sideways-rl; text-orientation: upright; }', description: 'sideways modes ignore text-orientation' },
    { code: '.v { writing-mode: vertical-rl; text-orientation: var(--o); }' },
    { code: '.tcy { writing-mode: vertical-rl; text-orientation: upright; text-combine-upright: all; }', description: 'tate-chu-yoko on the same element' },
    { code: 'p.note { text-orientation: upright; }', description: 'class on the subject is not plain body text' },
    { code: '.v { writing-mode: vertical-rl; & .tcy { writing-mode: horizontal-tb; text-orientation: upright; } }', description: 'nearest writing-mode is horizontal' },
  ],
  reject: [
    { code: '.tate { writing-mode: vertical-rl; text-orientation: upright; }', message: MSG },
    { code: '.tate { -webkit-writing-mode: vertical-rl; -webkit-text-orientation: upright; }' },
    { code: '.tate { writing-mode: tb-rl; text-orientation: UPRIGHT !important; }' },
    { code: '.tate { writing-mode: vertical-lr; text-orientation: upright; text-combine-upright: none; }' },
    { code: '.tate { writing-mode: vertical-rl; & p { text-orientation: upright; } }', description: 'nested inside a vertical block' },
    {
      code: '.tate p { text-orientation: upright; }',
      message:
        'Unexpected "text-orientation: upright" on body text: every Latin word and number in it is stacked letter by letter. JLREQ § 3.2.3 rotates words and sentences (the default "mixed"); set upright only on short runs such as acronyms, and use text-combine-upright for two-digit numbers. (ja-typography/no-text-orientation-upright-for-latin)',
    },
    { code: ':root { text-orientation: upright; }' },
    { code: 'body, .x { text-orientation: upright; }' },
    {
      code: '.tate { writing-mode: vertical-rl; text-orientation: upright; -webkit-text-orientation: upright; }',
      warnings: 2,
    },
  ],
});

testRule({
  ruleName: 'ja-typography/no-text-orientation-upright-for-latin',
  config: [true, { ignoreSelectors: ['/^\\.poem/'], bodyElements: ['p'] }],
  accept: [
    { code: '.poem { writing-mode: vertical-rl; text-orientation: upright; }' },
    { code: 'li { text-orientation: upright; }', description: 'li is not in bodyElements' },
  ],
  reject: [{ code: 'p { text-orientation: upright; }' }, { code: '.tate { writing-mode: vertical-rl; text-orientation: upright; }' }],
});
