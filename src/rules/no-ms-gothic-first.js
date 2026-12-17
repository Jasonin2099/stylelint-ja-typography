import stylelint from 'stylelint';

import {
  fontShorthandFamilies,
  isIgnoredSelector,
  isJapaneseFont,
  isStringOrRegExp,
  ruleName as ns,
  ruleUrl,
} from '../utils.js';

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint;

const name = 'no-ms-gothic-first';
export const ruleName = ns(name);

/**
 * The Windows 3.1-era Japanese fonts (lower-cased family names, English and
 * Japanese). Each ships as a single face (Windows 11 font list).
 */
export const MS_FONTS = new Set([
  'ms gothic',
  'ms pgothic',
  'ms ui gothic',
  'ms mincho',
  'ms pmincho',
  'ｍｓ ゴシック',
  'ｍｓ ｐゴシック',
  'ｍｓ 明朝',
  'ｍｓ ｐ明朝',
]);

/** Generic families: the browser's own choice covers Japanese, so nothing after them is reached. */
const GENERIC = new Set([
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif',
  'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'math', 'fangsong', 'generic(kai)',
  'generic(fangsong)', 'generic(nastaliq)',
]);

/**
 * Families that exist only on macOS / iOS: Windows skips them, so an MS font
 * after them is still the first Japanese font there.
 */
const APPLE_ONLY_RE = /^(hiragino|ヒラギノ|osaka|yugothic|yumincho|游ゴシック体|游明朝体|-apple-system|blinkmacsystemfont|apple )/;

export const messages = ruleMessages(ruleName, {
  rejected: (font) =>
    `Unexpected "${font}" before any current Japanese font: on Windows it is the first family with Japanese glyphs, so it is used for all Japanese text and the fonts after it are never reached. It has a single weight (bold is synthesized). List a current font first (e.g. "Yu Gothic", "Meiryo", "BIZ UDPGothic") and keep "${font}" as a late fallback.`,
});

const meta = { url: ruleUrl(name) };

/** Family names as written (quotes removed, spaces collapsed). */
function families(value) {
  return String(value)
    .split(',')
    .map((f) => f.trim().replace(/^(["'])(.*)\1$/s, '$2').replace(/\s+/g, ' '))
    .filter(Boolean);
}

const rule = (primary, secondaryOptions) => (root, result) => {
  const valid = validateOptions(
    result,
    ruleName,
    { actual: primary, possible: [true] },
    {
      actual: secondaryOptions,
      possible: { ignoreMonospace: [true, false], ignoreSelectors: [isStringOrRegExp] },
      optional: true,
    },
  );
  if (!valid) return;
  const ignoreMonospace = secondaryOptions?.ignoreMonospace ?? true;

  root.walkDecls(/^(font-family|font)$/i, (decl) => {
    if (decl.parent?.type === 'atrule' && /^font-face$/i.test(decl.parent.name)) return;
    if (/var\(|env\(|\$|@\{|#\{/i.test(decl.value)) return;
    const list = decl.prop.toLowerCase() === 'font' ? fontShorthandFamilies(decl.value) : decl.value;
    if (!list) return;
    const names = families(list);
    const lower = names.map((n) => n.toLowerCase());
    const first = lower.findIndex(
      (n) => GENERIC.has(n) || (isJapaneseFont(n) && !APPLE_ONLY_RE.test(n)),
    );
    if (first < 0 || !MS_FONTS.has(lower[first])) return;
    // MS Gothic / MS Mincho are fixed pitch: a deliberate choice for code.
    if (ignoreMonospace && lower.includes('monospace')) return;
    if (isIgnoredSelector(decl, secondaryOptions?.ignoreSelectors)) return;
    report({ message: messages.rejected(names[first]), node: decl, word: names[first], result, ruleName });
  });
};

rule.ruleName = ruleName;
rule.messages = messages;
rule.meta = meta;

export default createPlugin(ruleName, rule);
