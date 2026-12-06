import assert from 'node:assert/strict';
import { test } from 'node:test';
import stylelint from 'stylelint';

import plugins from '../src/index.js';
import { testRule } from './helpers.js';

const FIRST =
  'Unexpected "hanging-punctuation: first" on Japanese text: it hangs an opening bracket (「) or an ideographic space at the start of the paragraph outside the box, so a full-width space used as the paragraph indent ends up in the margin. JLREQ § 3.8.2 hangs only full stops and commas (。、) at the line end; use "allow-end". (ja-typography/hanging-punctuation-japanese)';
const LAST =
  'Unexpected "hanging-punctuation: last" on Japanese text: it hangs a closing bracket (」) at the end of the paragraph outside the box, while JLREQ § 3.8.2 hangs only full stops and commas (。、); use "allow-end". (ja-typography/hanging-punctuation-japanese)';
const FORCE =
  'Unexpected "hanging-punctuation: force-end" on Japanese text: it hangs every full stop or comma at a line end, even when it fits inside the line. JLREQ § 3.8.2 hangs one only when it would otherwise have to move to the next line, which is "allow-end". (ja-typography/hanging-punctuation-japanese)';

testRule({
  ruleName: 'ja-typography/hanging-punctuation-japanese',
  config: true,
  accept: [
    { code: ':lang(ja) p { hanging-punctuation: allow-end; }' },
    { code: ':lang(ja) p { hanging-punctuation: none; }' },
    { code: ':lang(ja) p { hanging-punctuation: var(--hp); }' },
    { code: 'blockquote { hanging-punctuation: first last; }', description: 'not known to be Japanese' },
    { code: ':lang(en) blockquote { hanging-punctuation: first force-end last; }' },
    { code: ':lang(ja) p { text-align: justify; }' },
  ],
  reject: [
    { code: ':lang(ja) p { hanging-punctuation: first; }', message: FIRST },
    { code: ':lang(ja) p { hanging-punctuation: last; }', message: LAST },
    { code: ':lang(ja) p { hanging-punctuation: force-end; }', message: FORCE },
    { code: '[lang="ja"] p { hanging-punctuation: FORCE-END !important; }' },
    {
      code: ':lang(ja) p { hanging-punctuation: first allow-end last; }',
      warnings: 2,
      description: 'one warning per keyword',
    },
    { code: 'body { font-family: "Noto Serif JP", serif; & p { hanging-punctuation: first force-end; } }', warnings: 2 },
  ],
});

testRule({
  ruleName: 'ja-typography/hanging-punctuation-japanese',
  config: [true, { assumeJapanese: true, ignore: ['force-end'], ignoreSelectors: ['blockquote'] }],
  accept: [
    { code: 'p { hanging-punctuation: force-end; }' },
    { code: 'blockquote { hanging-punctuation: first last; }' },
  ],
  reject: [{ code: 'p { hanging-punctuation: first force-end; }', message: FIRST }],
});

test('rejects unknown "ignore" values', async () => {
  const { results } = await stylelint.lint({
    code: 'p {}',
    config: { plugins, rules: { 'ja-typography/hanging-punctuation-japanese': [true, { ignore: ['nope'] }] } },
  });
  assert.equal(results[0].invalidOptionWarnings.length, 1);
});
