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

const name = 'text-justify-japanese';
export const ruleName = ns(name);

export const messages = ruleMessages(ruleName, {
  interWord: () =>
    'Unexpected "text-justify: inter-word" on Japanese text: it adjusts spacing at word separators only, and Japanese has none, so justified lines without spaces are not adjusted (or all the slack goes into the few spaces). JLREQ § 3.8.1 adjusts Japanese lines between characters too. Remove it (the initial value "auto" lets the browser pick a method for the language) or use "inter-character".',
  none: () =>
    'Unexpected "text-justify: none" with "text-align: justify": "none" removes every justification opportunity, so the lines are not justified. CSS Text 3 § 6.4 intends "none" for user stylesheets; remove one of the two.',
});

const meta = { url: ruleUrl(name) };

const isJustify = (decl) => decl.prop.toLowerCase() === 'text-align' && keyword(decl.value) === 'justify';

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

  root.walkDecls(/^text-justify$/i, (decl) => {
    const value = keyword(decl.value);
    if (isIgnoredSelector(decl, secondaryOptions?.ignoreSelectors)) return;
    if (value === 'inter-word') {
      if (!isJapaneseContext(decl, secondaryOptions)) return;
      report({ message: messages.interWord(), node: decl, word: decl.value.trim(), result, ruleName });
    } else if (value === 'none') {
      // Only when the same block asks for justification: on its own, `none`
      // may be a deliberate reset (e.g. in a user or reading-mode stylesheet).
      const siblings = decl.parent?.nodes ?? [];
      if (!siblings.some((n) => n.type === 'decl' && isJustify(n))) return;
      report({ message: messages.none(), node: decl, word: decl.value.trim(), result, ruleName });
    }
  });
};

rule.ruleName = ruleName;
rule.messages = messages;
rule.meta = meta;

export default createPlugin(ruleName, rule);
