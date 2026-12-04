import stylelint from 'stylelint';

import {
  isIgnoredSelector,
  isJapaneseContext,
  isStringOrRegExp,
  keyword,
  ruleName as ns,
  ruleUrl,
} from '../utils.js';

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint;

const name = 'no-break-all-on-mixed-text';
export const ruleName = ns(name);

export const messages = ruleMessages(ruleName, {
  rejected: () =>
    'Unexpected "word-break: break-all" on Japanese text: it also splits Latin words and numbers between any two letters, while JLREQ § 3.2.6 breaks a Western word only where it can be hyphenated. To stop long words and URLs from overflowing, use "overflow-wrap: anywhere", which breaks a word only when it does not fit.',
});

const meta = { url: ruleUrl(name) };

const rule = (primary, secondaryOptions) => (root, result) => {
  const valid = validateOptions(
    result,
    ruleName,
    { actual: primary, possible: [true] },
    {
      actual: secondaryOptions,
      possible: { assumeJapanese: [true, false], ignoreSelectors: [isStringOrRegExp] },
      optional: true,
    },
  );
  if (!valid) return;

  root.walkDecls(/^(-ms-)?word-break$/i, (decl) => {
    if (keyword(decl.value) !== 'break-all') return;
    if (isIgnoredSelector(decl, secondaryOptions?.ignoreSelectors)) return;
    if (!isJapaneseContext(decl, secondaryOptions)) return;
    report({ message: messages.rejected(), node: decl, word: 'break-all', result, ruleName });
  });
};

rule.ruleName = ruleName;
rule.messages = messages;
rule.meta = meta;

export default createPlugin(ruleName, rule);
