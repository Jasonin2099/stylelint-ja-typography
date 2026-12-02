import stylelint from 'stylelint';

import {
  blockFontSize,
  DEFAULT_BODY_ELEMENTS,
  fontShorthandParts,
  isBodySelector,
  isIgnoredSelector,
  isJapaneseContext,
  isString,
  isStringOrRegExp,
  parseLength,
  ruleName as ns,
  ruleUrl,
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
