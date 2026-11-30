import stylelint from 'stylelint';

import {
  DEFAULT_BODY_ELEMENTS,
  isBodySelector,
  isIgnoredSelector,
  isJapaneseContext,
  isString,
  isStringOrRegExp,
  ruleName as ns,
  ruleUrl,
  siblingDecls,
} from '../utils.js';

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint;

const name = 'line-height-japanese-minimum';
export const ruleName = ns(name);

const fmt = (n) => String(Math.round(n * 100) / 100);

export const messages = ruleMessages(ruleName, {
  rejected: (value, ratio, minimum) =>
    `Line height "${value}" (${fmt(ratio)} × the font size) is below ${fmt(minimum)} on Japanese body text. JLREQ § 2.4.2 sets the line gap of running text between half an em and one em (line-height 1.5–2); a tighter gap makes lines of solid kanji and kana hard to follow.`,
});

const meta = { url: ruleUrl(name) };

export const DEFAULT_MINIMUM = 1.5;

const LENGTH_RE = /^([+]?(?:\d+\.?\d*|\.\d+))([a-z%]*)$/i;

function parseLength(raw) {
  const m = String(raw).trim().match(LENGTH_RE);
  return m ? { n: Number(m[1]), unit: m[2].toLowerCase() } : null;
}

/** `size/line-height` of a `font` shorthand, or null. */
function fontShorthandParts(value) {
  const m = String(value).match(/(?:^|\s)([+]?[\d.]+[a-z%]*)\s*\/\s*([^\s,]+)/i);
  return m ? { size: m[1], lineHeight: m[2] } : null;
}

/** The font size set in the same block, as written (`16px`, `1.125rem` …), or null. */
function blockFontSize(decl) {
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

/**
 * Line height as a multiple of the font size, or null when it cannot be
 * known from the stylesheet (normal, variables, calc(), lengths without a
 * font size in the same unit in the same block).
 */
function ratioOf(raw, fontSize) {
  const v = String(raw).trim().replace(/\s*!important\s*$/i, '');
  const len = parseLength(v);
  if (!len) return null;
  if (len.unit === '') return len.n;
  if (len.unit === '%') return len.n / 100;
  // 1ic is the advance of 水, one em in Japanese fonts.
  if (len.unit === 'em' || len.unit === 'ic') return len.n;
  const size = fontSize && parseLength(fontSize);
  if (size && size.unit === len.unit && size.n > 0) return len.n / size.n;
  return null;
}

const rule = (primary, secondaryOptions) => (root, result) => {
  const valid = validateOptions(
    result,
    ruleName,
    { actual: primary, possible: [true] },
    {
      actual: secondaryOptions,
      possible: {
        minimum: [(v) => typeof v === 'number' && v >= 1 && v <= 3],
        assumeJapanese: [true, false],
        bodyElements: [isString],
        ignoreSelectors: [isStringOrRegExp],
      },
      optional: true,
    },
  );
  if (!valid) return;

  const minimum = secondaryOptions?.minimum ?? DEFAULT_MINIMUM;
  const bodyElements = (secondaryOptions?.bodyElements ?? DEFAULT_BODY_ELEMENTS).map((e) =>
    e.toLowerCase(),
  );

  root.walkDecls(/^(line-height|font)$/i, (decl) => {
    const parent = decl.parent;
    if (!parent || parent.type !== 'rule') return;
    const isFont = decl.prop.toLowerCase() === 'font';
    let raw = decl.value;
    if (isFont) {
      const parts = fontShorthandParts(decl.value);
      if (!parts) return;
      raw = parts.lineHeight;
    }
    if (isIgnoredSelector(decl, secondaryOptions?.ignoreSelectors)) return;
    if (!isBodySelector(parent.selector, bodyElements)) return;
    if (!isJapaneseContext(decl, secondaryOptions)) return;
    const ratio = ratioOf(raw, isFont ? fontShorthandParts(decl.value).size : blockFontSize(decl));
    if (ratio === null || ratio >= minimum) return;
    report({
      message: messages.rejected(raw.trim(), ratio, minimum),
      node: decl,
      word: raw.trim(),
      result,
      ruleName,
    });
  });
};

rule.ruleName = ruleName;
rule.messages = messages;
rule.meta = meta;

export default createPlugin(ruleName, rule);
