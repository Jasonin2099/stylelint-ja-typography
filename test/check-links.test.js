import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  checkLinks,
  collectAnchors,
  extractLinks,
  slugify,
} from '../scripts/check-links.js';

const SCRIPT = fileURLToPath(new URL('../scripts/check-links.js', import.meta.url));
const temps = [];

function makeTree(files) {
  const root = mkdtempSync(join(tmpdir(), 'check-links-'));
  temps.push(root);
  for (const [rel, contents] of Object.entries(files)) {
    const full = join(root, rel);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, contents);
  }
  return root;
}

after(() => {
  for (const dir of temps) rmSync(dir, { recursive: true, force: true });
});

describe('GitHub heading slugs', () => {
  it('keeps Japanese letters and drops Japanese punctuation', () => {
    assert.equal(slugify('理由'), '理由');
    assert.equal(slugify('「日本語のテキスト」の判定'), '日本語のテキストの判定');
    assert.equal(slugify('How “Japanese text” is detected'), 'how-japanese-text-is-detected');
  });

  it('strips ASCII punctuation and turns spaces into hyphens', () => {
    assert.equal(slugify('Hello World'), 'hello-world');
    assert.equal(slugify('A & B'), 'a--b');
    assert.equal(slugify('`true`'), 'true');
    assert.equal(slugify('features: ["palt", "liga"]'), 'features-palt-liga');
  });

  it('numbers duplicate headings in document order', () => {
    const anchors = collectAnchors('# Foo\n\n# Foo\n\n# Foo 1\n');
    assert.deepEqual([...anchors], ['foo', 'foo-1', 'foo-1-1']);
  });
});

describe('link extraction', () => {
  it('reads inline links and skips fenced code and http URLs later', () => {
    const md = [
      'See [local](./page.md) and [site](https://example.test/docs).',
      '',
      '```md',
      '[hidden](./missing.md)',
      '```',
      '',
      'Inline `[also-hidden](./nope.md)` stays quiet.',
      '',
    ].join('\n');
    assert.deepEqual(
      extractLinks(md).map((l) => l.href),
      ['./page.md', 'https://example.test/docs'],
    );
  });
});

describe('checkLinks fixtures', () => {
  it('accepts relative files, Japanese anchors, and skipped http links', () => {
    const root = makeTree({
      'README.md': '# Home\n\nSee [guide](docs/guide.md) and [web](https://example.test/x).\n',
      'docs/guide.md': [
        '# ガイド',
        '',
        'Jump to [理由](#理由) or [other](./other.md#hello-world).',
        '',
        '## 理由',
        '',
        'Details.',
        '',
      ].join('\n'),
      'docs/other.md': '# Hello World\n',
    });

    const { problems } = checkLinks(root);
    assert.deepEqual(problems, []);
  });

  it('reports a missing relative file', () => {
    const root = makeTree({
      'README.md': 'See [gone](docs/missing.md).\n',
    });
    const { problems } = checkLinks(root);
    assert.equal(problems.length, 1);
    assert.equal(problems[0].reason, 'target file is missing');
    assert.equal(problems[0].href, 'docs/missing.md');
  });

  it('reports a missing heading anchor, including Japanese headings', () => {
    const root = makeTree({
      'docs/guide.md': '# 理由\n\nSee [nope](#missing) and [ok](#理由).\n',
    });
    const { problems } = checkLinks(root);
    assert.equal(problems.length, 1);
    assert.equal(problems[0].reason, 'heading anchor is missing');
    assert.equal(problems[0].href, '#missing');
  });

  it('reports a missing cross-file Japanese anchor', () => {
    const root = makeTree({
      'README.md': 'See [section](docs/guide.ja.md#存在しない見出し).\n',
      'docs/guide.ja.md': '# 概要\n\n## 理由\n',
    });
    const { problems } = checkLinks(root);
    assert.equal(problems.length, 1);
    assert.equal(problems[0].href, 'docs/guide.ja.md#存在しない見出し');
  });

  it('does not fetch external http links', () => {
    const root = makeTree({
      'README.md': 'See [offsite](https://example.test/does-not-need-to-exist).\n',
    });
    const { problems } = checkLinks(root);
    assert.deepEqual(problems, []);
  });
});

describe('CLI', () => {
  it('exits 0 for a valid tree and 1 for a broken link', () => {
    const okRoot = makeTree({
      'README.md': '# Home\n\n[guide](docs/guide.md#使い方)\n',
      'docs/guide.md': '# 使い方\n',
    });
    const ok = spawnSync(process.execPath, [SCRIPT, '--root', okRoot], { encoding: 'utf8' });
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /markdown file/);

    const badRoot = makeTree({
      'README.md': '[gone](nope.md)\n',
    });
    const bad = spawnSync(process.execPath, [SCRIPT, '--root', badRoot], { encoding: 'utf8' });
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /target file is missing/);
  });
});
