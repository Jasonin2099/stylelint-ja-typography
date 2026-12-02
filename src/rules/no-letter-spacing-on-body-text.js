import stylelint from 'stylelint';

import {
  blockFontSize,
  DEFAULT_BODY_ELEMENTS,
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

const name = 'no-letter-spacing-on-body-text';
export const ruleName = ns(name);

const fmt = (n) => String(Math.round(n * 1000) / 1000);

export const messages = ruleMessages(ruleName, {
  rejected: (value, ratio, maximum) =>
    `Letter spacing "${value}" (${fmt(ratio)}em) on Japanese body text is wider than ${fmt(maximum)}em. JLREQ § 2.1.3 sets running kanji and kana solid (ベタ組) and keeps spaced setting (アキ組) for short headings; extra tracking takes the text off its one-em character grid.`,
});

const meta = { url: ruleUrl(name) };

export const DEFAULT_MAXIMUM = 0.05;

// JLREQ § 2.1.3 lists short captions among the places where spaced setting is used.
export const DEFAULT_ELEMENTS = DEFAULT_BODY_ELEMENTS.filter((e) => e !== 'figcaption');

/**
 * Letter spacing in em, or null when it cannot be known from the stylesheet
 * (variables, calc(), negative values, lengths without a font size in the
 * same unit in the same block).
 */
function emsOf(raw, fontSize) {
  const v = String(raw).trim().replace(/\s*!important\s*$/i, '');
  if (v.toLowerCase() === 'normal') return 0;
  const len = parseLength(v);
  if (!len) return null;
  if (len.unit === '') return len.n === 0 ? 0 : null;
  // CSS Text 4: percentages are relative to the font size.
  if (len.unit === '%') return len.n / 100;
  // 1ic is the advance of 水, one em in Japanese fonts.
  if (len.unit === 'em' || len.unit === 'ic') return len.n;
  if (len.n === 0) return 0;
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
        maximum: [(v) => typeof v === 'number' && v >= 0 && v <= 1],
        assumeJapanese: [true, false],
        bodyElements: [isString],
        ignoreSelectors: [isStringOrRegExp],
      },
      optional: true,
    },
  );
  if (!valid) return;

  const maximum = secondaryOptions?.maximum ?? DEFAULT_MAXIMUM;
  const bodyElements = (secondaryOptions?.bodyElements ?? DEFAULT_ELEMENTS).map((e) =>
    e.toLowerCase(),
  );

  root.walkDecls(/^letter-spacing$/i, (decl) => {
    const parent = decl.parent;
    if (!parent || parent.type !== 'rule') return;
    if (isIgnoredSelector(decl, secondaryOptions?.ignoreSelectors)) return;
    if (!isBodySelector(parent.selector, bodyElements)) return;
    if (!isJapaneseContext(decl, secondaryOptions)) return;
    const ems = emsOf(decl.value, blockFontSize(decl));
    if (ems === null || ems <= maximum + 1e-9) return;
    const raw = decl.value.trim().replace(/\s*!important\s*$/i, '');
    report({
      message: messages.rejected(raw, ems, maximum),
      node: decl,
      word: raw,
      result,
      ruleName,
    });
  });
};

rule.ruleName = ruleName;
rule.messages = messages;
rule.meta = meta;

export default createPlugin(ruleName, rule);
