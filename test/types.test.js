import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import plugins from '../src/index.js';
import recommended from '../src/configs/recommended.js';

const root = new URL('../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
const indexDts = readFileSync(new URL('src/index.d.ts', root), 'utf8');
const recommendedDts = readFileSync(new URL('src/configs/recommended.d.ts', root), 'utf8');

const STYLELINT_SECONDARY = new Set(['severity', 'message', 'url', 'reportDisables', 'disableFix']);

function shortName(ruleName) {
  return ruleName.replace(/^ja-typography\//, '');
}

function declaredSecondaryMap(dts) {
  const block = dts.match(/export interface RuleSecondaryOptions \{([\s\S]*?)\n\}/);
  assert.ok(block, 'RuleSecondaryOptions is declared');
  const entries = [...block[1].matchAll(/'([^']+)':\s*(\w+);/g)];
  return Object.fromEntries(entries.map(([, name, typeName]) => [name, typeName]));
}

function interfaceFields(dts, typeName) {
  if (typeName === 'PrimaryOnlyOptions') return [];
  const block = dts.match(new RegExp(`export interface ${typeName}(?: extends \\w+)? \\{([\\s\\S]*?)\\n\\}`));
  assert.ok(block, `${typeName} is declared`);
  return [...block[1].matchAll(/^\s*(\w+)\??:/gm)].map((m) => m[1]).sort();
}

function runtimeSecondaryKeys(ruleFile) {
  const src = readFileSync(new URL(`src/rules/${ruleFile}.js`, root), 'utf8');
  const possible = src.match(/actual:\s*secondaryOptions,[\s\S]*?possible:\s*\{([\s\S]*?)\}/);
  if (!possible) return [];
  return [...possible[1].matchAll(/(\w+)\s*:/g)].map((m) => m[1]).sort();
}

test('package.json wires TypeScript types for the plugin and recommended config', () => {
  assert.equal(pkg.types, './src/index.d.ts');
  assert.deepEqual(Object.keys(pkg.exports['.']), ['types', 'default']);
  assert.equal(pkg.exports['.'].types, './src/index.d.ts');
  assert.equal(pkg.exports['.'].default, './src/index.js');
  assert.deepEqual(Object.keys(pkg.exports['./recommended']), ['types', 'default']);
  assert.equal(pkg.exports['./recommended'].types, './src/configs/recommended.d.ts');
  assert.equal(pkg.exports['./recommended'].default, './src/configs/recommended.js');
  assert.ok(pkg.files.includes('src'), 'files includes src, which ships the .d.ts files');
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['postcss-selector-parser', 'postcss-value-parser']);
});

test('every rule exported by src/index.js is declared in the type definitions', () => {
  const declared = declaredSecondaryMap(indexDts);
  const runtime = plugins.map((p) => shortName(p.ruleName)).sort();
  assert.deepEqual(Object.keys(declared).sort(), runtime);

  for (const name of runtime) {
    assert.match(indexDts, new RegExp(`ja-typography/\\$\\{ShortRuleName\\}|'${name}'`));
    const declaredKeys = interfaceFields(indexDts, declared[name]).filter((k) => !STYLELINT_SECONDARY.has(k));
    assert.deepEqual(declaredKeys, runtimeSecondaryKeys(name), name);
  }
});

test('declared exports match the runtime module', async () => {
  assert.match(indexDts, /export default plugins;/);
  assert.match(recommendedDts, /export default recommended;/);

  const main = await import('stylelint-ja-typography');
  const rec = await import('stylelint-ja-typography/recommended');
  assert.equal(main.default, plugins);
  assert.equal(rec.default, recommended);
  assert.deepEqual(Object.keys(main), ['default']);
  assert.deepEqual(Object.keys(rec), ['default']);
  assert.ok(Array.isArray(main.default));
  assert.equal(typeof rec.default.rules, 'object');

  for (const name of Object.keys(recommended.rules)) {
    assert.ok(
      plugins.some((p) => p.ruleName === name),
      `${name} in recommended is an exported rule`,
    );
  }
});

test('TypeScript accepts the declaration files and a typed config', (t) => {
  const tsc = fileURLToPath(new URL('node_modules/typescript/bin/tsc', root));
  if (!existsSync(tsc)) {
    t.skip('typescript is not installed');
    return;
  }

  const result = spawnSync(process.execPath, [tsc, '-p', fileURLToPath(new URL('tsconfig.json', root))], {
    cwd: fileURLToPath(root),
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});
