import selectorParser from 'postcss-selector-parser';
import valueParser from 'postcss-value-parser';

export const NAMESPACE = 'ja-typography';
const REPO = 'https://github.com/Jasonin2099/stylelint-ja-typography';

export const ruleName = (name) => `${NAMESPACE}/${name}`;
export const ruleUrl = (name) => `${REPO}/blob/main/docs/rules/${name}.md`;

/** Direct declarations of the block that contains `decl`. */
export function siblingDecls(decl) {
  const parent = decl.parent;
  if (!parent || !parent.nodes) return [];
  return parent.nodes.filter((n) => n.type === 'decl');
}

export function findSibling(decl, prop) {
  const want = Array.isArray(prop) ? prop : [prop];
  return siblingDecls(decl).filter((d) => want.includes(d.prop.toLowerCase()));
}

export function keyword(value) {
  return String(value).trim().toLowerCase().replace(/\s*!important\s*$/, '');
}

/**
 * Parse a font-feature-settings value into
 * [{ tag, enabled, node, raw }]. Returns null for values we cannot read
 * (variables, `normal`, functions).
 */
export function parseFeatureSettings(value) {
  const v = keyword(value);
  if (v === 'normal' || /var\(|env\(|\$|@\{/.test(v)) return null;
  const parsed = valueParser(value);
  const items = [];
  let current = null;
  for (const node of parsed.nodes) {
    if (node.type === 'div' && node.value === ',') {
      current = null;
      continue;
    }
    if (node.type === 'string') {
      current = { tag: node.value, enabled: true, node, setting: null };
      items.push(current);
      continue;
    }
    if (node.type === 'word' && current) {
      const w = node.value.toLowerCase();
      if (w === '!important') continue;
      current.setting = w;
      current.enabled = !(w === 'off' || w === '0');
    }
  }
  return items;
}

/**
 * True when a BCP 47 language tag or :lang() range names Japanese:
 * the primary subtag is `ja` (so `ja`, `ja-JP`, `ja-Latn-JP`, `ja-*`).
 * Region-only wildcards such as `*-JP` are not Japanese.
 */
export function isJapaneseLanguageRange(range) {
  let tag = String(range ?? '').trim();
  if (
    (tag.startsWith('"') && tag.endsWith('"') && tag.length >= 2) ||
    (tag.startsWith("'") && tag.endsWith("'") && tag.length >= 2)
  ) {
    tag = tag.slice(1, -1).trim();
  }
  tag = tag.replace(/\\(.)/g, '$1').toLowerCase();
  if (!tag || tag === '*') return false;
  return tag.split('-')[0] === 'ja';
}

function unquoteCssString(value) {
  const v = String(value ?? '');
  if (
    (v.startsWith('"') && v.endsWith('"') && v.length >= 2) ||
    (v.startsWith("'") && v.endsWith("'") && v.length >= 2)
  ) {
    return v.slice(1, -1);
  }
  return v;
}

function langPseudoRanges(pseudo) {
  const ranges = [];
  for (const arg of pseudo.nodes ?? []) {
    arg.each((node) => {
      if (node.type === 'string') ranges.push(unquoteCssString(node.value));
      else if (node.type === 'tag') ranges.push(node.value);
    });
  }
  return ranges;
}

function langAttributeIndicatesJapanese(attr) {
  if (String(attr.attribute ?? '').trim().toLowerCase() !== 'lang') return false;
  if (!attr.operator || attr.value == null || attr.value === '') return false;
  const value = String(attr.value).trim();
  if (attr.operator === '=' || attr.operator === '|=') return isJapaneseLanguageRange(value);
  if (attr.operator === '^=') {
    const prefix = value.toLowerCase();
    return prefix === 'ja' || prefix.startsWith('ja-');
  }
  return false;
}

/**
 * True when a selector targets Japanese through :lang() or a [lang] attribute.
 * Covers Selectors Level 4 lists and quoted ranges, BCP 47 tags such as
 * `ja-JP`, and attribute forms `[lang=ja]`, `[lang|="ja"]`, `[lang^="ja-"]`.
 */
export function selectorIndicatesJapanese(selector) {
  if (!selector) return false;
  let found = false;
  try {
    selectorParser((root) => {
      root.walkPseudos((pseudo) => {
        if (found || pseudo.value.toLowerCase() !== ':lang') return;
        if (langPseudoRanges(pseudo).some(isJapaneseLanguageRange)) found = true;
      });
      root.walkAttributes((attr) => {
        if (found) return;
        if (langAttributeIndicatesJapanese(attr)) found = true;
      });
    }).processSync(selector);
  } catch {
    return false;
  }
  return found;
}

function enclosingSelectorsIndicateJapanese(decl) {
  let n = decl.parent;
  while (n && n.type !== 'root') {
    if (n.type === 'rule') {
      const selectors = Array.isArray(n.selectors) && n.selectors.length > 0 ? n.selectors : [n.selector];
      if (selectors.some((s) => selectorIndicatesJapanese(s))) return true;
    }
    n = n.parent;
  }
  return false;
}

/** Well-known Japanese font families (lower-cased, without quotes). */
export const JAPANESE_FONTS = [
  'hiragino sans', 'hiragino kaku gothic pro', 'hiragino kaku gothic pron',
  'hiragino mincho pro', 'hiragino mincho pron', 'hiragino maru gothic pro',
  'hiragino maru gothic pron', 'ヒラギノ角ゴシック', 'ヒラギノ角ゴ pro', 'ヒラギノ角ゴ pron',
  'ヒラギノ明朝 pro', 'ヒラギノ明朝 pron', 'yu gothic', 'yugothic', 'yu gothic ui',
  'yu gothic medium', '游ゴシック', '游ゴシック体', '游ゴシック medium', 'yu mincho',
  'yumincho', '游明朝', '游明朝体', 'meiryo', 'meiryo ui', 'メイリオ', 'ms gothic',
  'ms pgothic', 'ms ui gothic', 'ｍｓ ゴシック', 'ｍｓ ｐゴシック', 'ms mincho', 'ms pmincho',
  'ｍｓ 明朝', 'ｍｓ ｐ明朝', 'osaka', 'noto sans jp', 'noto serif jp', 'noto sans cjk jp',
  'noto serif cjk jp', 'source han sans', 'source han sans jp', 'source han serif',
  'source han serif jp', '源ノ角ゴシック', '源ノ明朝', 'biz udgothic', 'biz udpgothic',
  'biz udmincho', 'biz udpmincho', 'm plus 1p', 'm plus 1', 'm plus 2', 'm plus rounded 1c',
  'kosugi', 'kosugi maru', 'sawarabi gothic', 'sawarabi mincho', 'zen kaku gothic new',
  'zen maru gothic', 'zen old mincho', 'shippori mincho', 'ibm plex sans jp', 'klee one',
  'kiwi maru', 'line seed jp', 'udev gothic', 'morisawa', 'a-otf',
];

export function fontFamilies(value) {
  return String(value)
    .split(',')
    .map((f) => f.trim().replace(/^["']|["']$/g, '').toLowerCase())
    .filter(Boolean);
}

/** Font families part of a `font` shorthand (everything after the size). */
export function fontShorthandFamilies(value) {
  const m = String(value).match(/(?:^|\s)[\d.]+[a-z%]*(?:\s*\/\s*[\d.]+[a-z%]*)?\s+(.+)$/i);
  return m ? m[1] : null;
}

export function isJapaneseFont(name) {
  const n = name.toLowerCase();
  if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(n)) return true;
  return JAPANESE_FONTS.some((f) => n === f || n.startsWith(`${f} `));
}

/**
 * True when the declaration is (heuristically) styling Japanese text:
 * - option `assumeJapanese: true`, or
 * - the enclosing selector uses a Japanese :lang() / [lang] form, or
 * - the same block (or an ancestor block) sets a Japanese font first in
 *   font-family / font.
 */
export function isJapaneseContext(decl, options = {}) {
  if (options.assumeJapanese) return true;
  if (enclosingSelectorsIndicateJapanese(decl)) return true;
  let n = decl.parent;
  while (n && n.type !== 'root') {
    if (n.nodes) {
      for (const d of n.nodes) {
        if (d.type !== 'decl') continue;
        const p = d.prop.toLowerCase();
        let families = null;
        if (p === 'font-family') families = d.value;
        if (p === 'font') families = fontShorthandFamilies(d.value);
        const first = families && fontFamilies(families)[0];
        if (first && isJapaneseFont(first)) return true;
      }
    }
    n = n.parent;
  }
  return false;
}

export function matchesAny(text, patterns = []) {
  return patterns.some((p) => {
    if (p instanceof RegExp) return p.test(text);
    const s = String(p);
    const m = s.match(/^\/(.+)\/([a-z]*)$/);
    return m ? new RegExp(m[1], m[2]).test(text) : s === text;
  });
}

export function isIgnoredSelector(decl, ignoreSelectors) {
  if (!ignoreSelectors || ignoreSelectors.length === 0) return false;
  const rule = decl.parent;
  if (!rule || rule.type !== 'rule') return false;
  return rule.selectors.some((s) => matchesAny(s.trim(), ignoreSelectors));
}

/** Returns the compound selectors (as arrays of nodes) at the right end of each selector. */
export function subjectCompounds(selector) {
  const out = [];
  try {
    selectorParser((root) => {
      root.each((sel) => {
        let compound = [];
        sel.each((node) => {
          if (node.type === 'combinator') compound = [];
          else if (node.type !== 'comment') compound.push(node);
        });
        out.push(compound);
      });
    }).processSync(selector);
  } catch {
    return [];
  }
  return out;
}

export const isString = (v) => typeof v === 'string';
export const isStringOrRegExp = (v) => typeof v === 'string' || v instanceof RegExp;

export const DEFAULT_BODY_ELEMENTS = [
  'html', 'body', 'main', 'article', 'section', 'p', 'li', 'dd', 'dt', 'td', 'th',
  'blockquote', 'figcaption', 'div',
];

/**
 * True when a selector's subject is a plain body-text element (`p`, `body`,
 * `*`, `:root`, `:where(p, li)` …) without a class, id or other attribute.
 */
export function isBodySelector(selector, bodyElements) {
  return subjectCompounds(selector).some((compound) => {
    let body = false;
    for (const node of compound) {
      if (node.type === 'class' || node.type === 'id' || node.type === 'nesting') return false;
      if (node.type === 'attribute' && node.attribute.toLowerCase() !== 'lang') return false;
      if (node.type === 'universal') body = true;
      if (node.type === 'tag' && bodyElements.includes(node.value.toLowerCase())) body = true;
      if (node.type === 'pseudo' && node.value.toLowerCase() === ':root') body = true;
      if (node.type === 'pseudo' && /^:(where|is)$/i.test(node.value)) {
        if (node.nodes.some((s) => isBodySelector(String(s), bodyElements))) body = true;
      }
    }
    return body;
  });
}

const LENGTH_RE = /^([+]?(?:\d+\.?\d*|\.\d+))([a-z%]*)$/i;

/** `{ n, unit }` of a non-negative number with an optional unit (`1.5`, `16px`, `120%`), or null. */
export function parseLength(raw) {
  const m = String(raw).trim().match(LENGTH_RE);
  return m ? { n: Number(m[1]), unit: m[2].toLowerCase() } : null;
}

/** `size/line-height` of a `font` shorthand, or null. */
export function fontShorthandParts(value) {
  const m = String(value).match(/(?:^|\s)([+]?[\d.]+[a-z%]*)\s*\/\s*([^\s,]+)/i);
  return m ? { size: m[1], lineHeight: m[2] } : null;
}

/** The font size set in the same block, as written (`16px`, `1.125rem` …), or null. */
export function blockFontSize(decl) {
  let size = null;
  for (const d of siblingDecls(decl)) {
    const p = d.prop.toLowerCase();
    if (p === 'font-size') size = d.value;
    if (p === 'font') {
      const parts = fontShorthandParts(d.value);
      const m = parts ? null : String(d.value).match(/(?:^|\s)([+]?[\d.]+[a-z%]*)\s+\S/i);
      size = parts?.size ?? (m ? m[1] : size);
    }
  }
  return size;
}
