#!/usr/bin/env node
/**
 * Check relative Markdown links and heading anchors.
 * External http(s) URLs are skipped (no network).
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SKIP_DIRS = new Set(['.git', 'node_modules', 'coverage']);
const MARKDOWN_EXT = new Set(['.md', '.markdown']);

/**
 * GitHub heading slug: lowercase, drop punctuation, keep letters (including
 * Japanese), digits, `_` and `-`, then turn spaces into hyphens.
 * Duplicate headings in one file get `-1`, `-2`, … suffixes.
 */
export function slugify(value, maintainCase = false) {
  if (typeof value !== 'string') return '';
  const text = maintainCase ? value : value.toLowerCase();
  return text.replace(/[^\p{L}\p{N}\p{M}_ -]/gu, '').replace(/ /g, '-');
}

export class GithubSlugger {
  constructor() {
    this.occurrences = Object.create(null);
  }

  slug(value) {
    let result = slugify(value);
    const original = result;
    while (Object.hasOwn(this.occurrences, result)) {
      this.occurrences[original] += 1;
      result = `${original}-${this.occurrences[original]}`;
    }
    this.occurrences[result] = 0;
    return result;
  }
}

export function headingPlainText(raw) {
  return String(raw)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/`+/g, '')
    .replace(/[*~]/g, '')
    .trim();
}

function isFenceLine(line) {
  return /^(?: {0,3})(`{3,}|~{3,})/.test(line);
}

function fenceMarker(line) {
  const m = line.match(/^(?: {0,3})(`{3,}|~{3,})/);
  return m ? m[1][0] : '';
}

/** Replace inline `code` so links inside it are ignored. */
function maskInlineCode(line) {
  return line.replace(/`+[^`]*`+/g, (m) => ' '.repeat(m.length));
}

function stripYamlFrontMatter(lines) {
  if (lines[0] !== '---') return lines;
  const end = lines.indexOf('---', 1);
  if (end === -1) return lines;
  return lines.map((line, i) => (i <= end ? '' : line));
}

function walkLines(markdown, visit) {
  const lines = stripYamlFrontMatter(markdown.split(/\r?\n/));
  let fence = '';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (fence) {
      if (isFenceLine(line) && fenceMarker(line) === fence) fence = '';
      continue;
    }
    if (isFenceLine(line)) {
      fence = fenceMarker(line);
      continue;
    }
    visit(line, i + 1, lines, i);
  }
}

export function collectAnchors(markdown) {
  const slugger = new GithubSlugger();
  const anchors = new Set();

  walkLines(markdown, (line, _n, lines, i) => {
    const atx = line.match(/^(?: {0,3})(#{1,6})(?:[ \t]+|$)(.*?)(?:[ \t]+#+)?[ \t]*$/);
    if (atx && (atx[1].length < 7)) {
      const text = headingPlainText(atx[2] ?? '');
      anchors.add(slugger.slug(text));
    } else if (i + 1 < lines.length && /^(?: {0,3})(?:=+|-+)[ \t]*$/.test(lines[i + 1]) && line.trim()) {
      anchors.add(slugger.slug(headingPlainText(line)));
    }

    for (const m of line.matchAll(/\s(?:id|name)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi)) {
      anchors.add(m[1] || m[2] || m[3]);
    }
  });

  return anchors;
}

function parseDestination(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('<')) {
    const end = trimmed.indexOf('>');
    return end === -1 ? trimmed.slice(1) : trimmed.slice(1, end);
  }
  const space = trimmed.search(/\s/);
  return space === -1 ? trimmed : trimmed.slice(0, space);
}

function decodeHref(href) {
  try {
    return decodeURIComponent(href);
  } catch {
    return href;
  }
}

export function extractLinks(markdown) {
  const links = [];
  const definitions = new Map();
  const pendingRefs = [];

  walkLines(markdown, (line, lineNumber) => {
    const masked = maskInlineCode(line);

    const def = masked.match(/^(?: {0,3})\[([^\]]+)\]:\s+(\S+)(?:\s+.*)?$/);
    if (def) {
      definitions.set(def[1].trim().toLowerCase(), parseDestination(def[2]));
      links.push({ href: parseDestination(def[2]), line: lineNumber });
    }

    const inline = /!?\[(?:[^\]]*)\]\(([^)]+)\)/g;
    for (const m of masked.matchAll(inline)) {
      links.push({ href: parseDestination(m[1]), line: lineNumber });
    }

    const refs = /!?\[([^\]]+)\]\[([^\]]*)\]/g;
    for (const m of masked.matchAll(refs)) {
      pendingRefs.push({
        id: (m[2] || m[1]).trim().toLowerCase(),
        line: lineNumber,
      });
    }
  });

  for (const ref of pendingRefs) {
    const href = definitions.get(ref.id);
    if (href) links.push({ href, line: ref.line });
  }

  return links;
}

export function isExternalHref(href) {
  return /^(?:[a-zA-Z][a-zA-Z0-9+.-]*:|\/\/)/.test(href);
}

export function collectMarkdownFiles(root) {
  const files = [];

  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') && entry.name !== '.') {
        if (entry.isDirectory()) continue;
      }
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        walk(full);
      } else if (entry.isFile() && MARKDOWN_EXT.has(path.extname(entry.name).toLowerCase())) {
        files.push(full);
      }
    }
  }

  walk(root);
  files.sort();
  return files;
}

function isInsideRoot(root, target) {
  const rel = path.relative(root, target);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function resolveTarget(root, fromFile, hrefPath) {
  if (!hrefPath) return fromFile;
  if (hrefPath.startsWith('/')) return path.resolve(root, `.${hrefPath}`);
  return path.resolve(path.dirname(fromFile), hrefPath);
}

function fileExists(target) {
  try {
    const st = statSync(target);
    return st.isFile() || st.isDirectory();
  } catch {
    return false;
  }
}

function isMarkdownFile(target) {
  try {
    return statSync(target).isFile() && MARKDOWN_EXT.has(path.extname(target).toLowerCase());
  } catch {
    return false;
  }
}

export function checkLinks(root) {
  const absRoot = path.resolve(root);
  const problems = [];
  const files = collectMarkdownFiles(absRoot);
  const anchorCache = new Map();

  function anchorsFor(file) {
    if (!anchorCache.has(file)) {
      anchorCache.set(file, collectAnchors(readFileSync(file, 'utf8')));
    }
    return anchorCache.get(file);
  }

  for (const file of files) {
    const markdown = readFileSync(file, 'utf8');
    const relFile = path.relative(absRoot, file) || path.basename(file);

    for (const link of extractLinks(markdown)) {
      const href = decodeHref(link.href.trim());
      if (!href || isExternalHref(href)) continue;

      const hashIndex = href.indexOf('#');
      const rawPath = hashIndex === -1 ? href : href.slice(0, hashIndex);
      const rawHash = hashIndex === -1 ? '' : href.slice(hashIndex + 1);
      const hrefPath = rawPath.split('?')[0];
      const anchor = decodeHref(rawHash);

      const target = resolveTarget(absRoot, file, hrefPath);
      if (!isInsideRoot(absRoot, target)) {
        problems.push({
          file: relFile,
          line: link.line,
          href: link.href,
          reason: 'link escapes the repository root',
        });
        continue;
      }

      if (hrefPath && !fileExists(target)) {
        problems.push({
          file: relFile,
          line: link.line,
          href: link.href,
          reason: 'target file is missing',
        });
        continue;
      }

      if (!anchor) continue;

      const anchorFile = hrefPath ? target : file;
      if (!isMarkdownFile(anchorFile) && hrefPath) continue;

      const anchors = anchorsFor(anchorFile);
      const wanted = slugify(anchor);
      if (!anchors.has(anchor) && !anchors.has(wanted)) {
        problems.push({
          file: relFile,
          line: link.line,
          href: link.href,
          reason: 'heading anchor is missing',
        });
      }
    }
  }

  return { files: files.map((f) => path.relative(absRoot, f)), problems };
}

export function formatProblems(problems) {
  return problems.map((p) => `${p.file}:${p.line}: ${p.href} (${p.reason})`).join('\n');
}

function parseArgs(argv) {
  let root = process.cwd();
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--root') {
      root = argv[++i];
      if (!root) throw new Error('--root requires a directory');
    } else if (argv[i] === '--help' || argv[i] === '-h') {
      return { help: true, root };
    } else {
      throw new Error(`unknown argument: ${argv[i]}`);
    }
  }
  return { help: false, root };
}

export function main(argv = process.argv.slice(2)) {
  const { help, root } = parseArgs(argv);
  if (help) {
    process.stdout.write('Usage: node scripts/check-links.js [--root DIR]\n');
    return 0;
  }
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    process.stderr.write(`check-links: root is not a directory: ${root}\n`);
    return 1;
  }

  const { files, problems } = checkLinks(root);
  if (problems.length) {
    process.stderr.write(`${formatProblems(problems)}\n`);
    process.stderr.write(`check-links: ${problems.length} broken link(s) in ${files.length} markdown file(s)\n`);
    return 1;
  }
  process.stdout.write(`check-links: ${files.length} markdown file(s) ok\n`);
  return 0;
}

const invokedDirectly =
  Boolean(process.argv[1]) && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (invokedDirectly) {
  try {
    process.exitCode = main();
  } catch (err) {
    process.stderr.write(`check-links: ${err.message}\n`);
    process.exitCode = 1;
  }
}
