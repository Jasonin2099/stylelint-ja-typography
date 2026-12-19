import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import stylelint from 'stylelint';

import plugins from '../src/index.js';
import { isJapaneseContext, selectorIndicatesJapanese } from '../src/utils.js';
import { JAPANESE_CONTEXT_RULES, JAPANESE_LANG_SELECTORS } from './japanese-lang-selectors.js';

function fakeDecl(selector, ancestorSelector) {
  const root = { type: 'root' };
  const ancestor = ancestorSelector
    ? { type: 'rule', selector: ancestorSelector, selectors: [ancestorSelector], parent: root, nodes: [] }
    : root;
  const rule = {
    type: 'rule',
    selector,
    selectors: [selector],
    parent: ancestor,
    nodes: [],
  };
  return { type: 'decl', parent: rule };
}

describe('Japanese :lang() / [lang] selector table', () => {
  for (const row of JAPANESE_LANG_SELECTORS) {
    it(`${row.japanese ? 'detects' : 'ignores'} ${row.selector}`, () => {
      assert.equal(selectorIndicatesJapanese(row.selector), row.japanese);
      assert.equal(isJapaneseContext(fakeDecl(`${row.selector} p`)), row.japanese);
    });
  }

  it('detects Japanese on an enclosing nested selector', () => {
    assert.equal(isJapaneseContext(fakeDecl('& p', ':lang(ja-JP)')), true);
    assert.equal(isJapaneseContext(fakeDecl('& p', ':lang(en)')), false);
  });
});

for (const rule of JAPANESE_CONTEXT_RULES) {
  describe(`${rule.ruleName} Japanese selector table`, () => {
    const lintConfig = { plugins, rules: { [rule.ruleName]: true } };

    for (const row of JAPANESE_LANG_SELECTORS) {
      it(`${row.japanese ? 'reports' : 'accepts'} ${row.selector}`, async () => {
        const code = `${row.selector} p { ${rule.decl}; }`;
        const { results } = await stylelint.lint({ code, config: lintConfig });
        const [r] = results;
        assert.deepEqual(r.invalidOptionWarnings, []);
        if (row.japanese) {
          assert.ok(r.warnings.length >= 1, `${rule.ruleName} should report ${code}`);
          for (const w of r.warnings) assert.equal(w.rule, rule.ruleName);
        } else {
          assert.deepEqual(
            r.warnings.map((w) => w.text),
            [],
            `${rule.ruleName} should ignore ${code}`,
          );
        }
      });
    }
  });
}
