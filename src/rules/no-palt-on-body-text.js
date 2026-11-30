import stylelint from 'stylelint';

import {
  DEFAULT_BODY_ELEMENTS,
  isBodySelector,
  isIgnoredSelector,
  isString,
  isStringOrRegExp,
  parseFeatureSettings,
  ruleName as ns,
  ruleUrl,
} from '../utils.js';

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint;

const name = 'no-palt-on-body-text';
export const ruleName = ns(name);

export const messages = ruleMessages(ruleName, {
  rejected: (feature, selector) =>
    `Unexpected "${feature}" on body text selector "${selector}". Japanese running text is set solid (ベタ組み); apply "${feature}" to headings or short UI labels instead.`,
});

const meta = { url: ruleUrl(name) };

const PROPORTIONAL = new Set(['palt', 'pkna', 'vpal', 'vkna']);

export { DEFAULT_BODY_ELEMENTS };

const rule = (primary, secondaryOptions) => (root, result) => {
  const valid = validateOptions(
    result,
    ruleName,
    { actual: primary, possible: [true] },
    {
      actual: secondaryOptions,
      possible: { bodyElements: [isString], ignoreSelectors: [isStringOrRegExp] },
      optional: true,
    },
  );
  if (!valid) return;

  const bodyElements = (secondaryOptions?.bodyElements ?? DEFAULT_BODY_ELEMENTS).map((e) =>
    e.toLowerCase(),
  );

  root.walkDecls(/^font-feature-settings$/i, (decl) => {
    const parent = decl.parent;
    if (!parent || parent.type !== 'rule') return;
    if (isIgnoredSelector(decl, secondaryOptions?.ignoreSelectors)) return;
    if (!isBodySelector(parent.selector, bodyElements)) return;
    const features = parseFeatureSettings(decl.value);
    if (!features) return;
    for (const f of features) {
      if (!f.enabled || !PROPORTIONAL.has(f.tag)) continue;
      report({
        message: messages.rejected(f.tag, parent.selector),
        node: decl,
        word: f.tag,
        result,
        ruleName,
      });
    }
  });
};

rule.ruleName = ruleName;
rule.messages = messages;
rule.meta = meta;

export default createPlugin(ruleName, rule);
