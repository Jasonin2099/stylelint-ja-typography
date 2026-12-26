import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import stylelint from 'stylelint';

import plugins from '../src/index.js';
import recommended from '../src/configs/recommended.js';

const FIXTURE_DIR = fileURLToPath(new URL('./fixtures/', import.meta.url));
const VIOLATIONS = 'violations.css';

const validFixtures = readdirSync(FIXTURE_DIR)
  .filter((name) => name.endsWith('.css') && name !== VIOLATIONS)
  .sort();

const allRules = Object.fromEntries(plugins.map((plugin) => [plugin.ruleName, true]));

function warningLines(result) {
  return result.warnings.map((w) => `${w.rule}: ${w.text}`);
}

async function lint(code, config) {
  const { results } = await stylelint.lint({ code, config });
  return results[0];
}

function readFixture(name) {
  return readFileSync(join(FIXTURE_DIR, name), 'utf8');
}

describe('fixture corpus of idiomatic Japanese CSS', () => {
  it('includes realistic snippets for body, headings, tategaki, UI and code', () => {
    assert.deepEqual(validFixtures, [
      'article-body.css',
      'code-monospace.css',
      'headings-palt.css',
      'literary-mincho.css',
      'mixed-ui.css',
      'tategaki.css',
    ]);
  });

  for (const file of validFixtures) {
    const code = readFixture(file);

    it(`${file}: recommended reports no warnings`, async () => {
      const result = await lint(code, recommended);
      assert.deepEqual(result.invalidOptionWarnings, []);
      assert.deepEqual(warningLines(result), []);
    });

    for (const plugin of plugins) {
      it(`${file}: ${plugin.ruleName} reports no warnings`, async () => {
        const result = await lint(code, {
          plugins,
          rules: { [plugin.ruleName]: true },
        });
        assert.deepEqual(result.invalidOptionWarnings, []);
        assert.deepEqual(warningLines(result), []);
      });
    }

    it(`${file}: every rule enabled together reports no warnings`, async () => {
      const result = await lint(code, { plugins, rules: allRules });
      assert.deepEqual(result.invalidOptionWarnings, []);
      assert.deepEqual(warningLines(result), []);
    });
  }

  it('intentional-violation fixture is reported by recommended', async () => {
    const result = await lint(readFixture(VIOLATIONS), recommended);
    const rules = [...new Set(result.warnings.map((w) => w.rule))].sort();
    assert.deepEqual(rules, [
      'ja-typography/keep-all-needs-overflow-wrap',
      'ja-typography/no-obsolete-writing-mode',
      'ja-typography/no-palt-on-body-text',
      'ja-typography/no-synthetic-italic',
      'ja-typography/palt-vpal-match-writing-mode',
    ]);
  });
});
