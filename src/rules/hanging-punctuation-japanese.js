import stylelint from 'stylelint';
import valueParser from 'postcss-value-parser';

import {
  isIgnoredSelector,
  isJapaneseContext,
  isStringOrRegExp,
  ruleName as ns,
  ruleUrl,
} from '../utils.js';

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint;

const name = 'hanging-punctuation-japanese';
export const ruleName = ns(name);

const CHECKS = ['first', 'last', 'force-end'];

export const messages = ruleMessages(ruleName, {
  first: () =>
    'Unexpected "hanging-punctuation: first" on Japanese text: it hangs an opening bracket (「) or an ideographic space at the start of the paragraph outside the box, so a full-width space used as the paragraph indent ends up in the margin. JLREQ § 3.8.2 hangs only full stops and commas (。、) at the line end; use "allow-end".',
  last: () =>
    'Unexpected "hanging-punctuation: last" on Japanese text: it hangs a closing bracket (」) at the end of the paragraph outside the box, while JLREQ § 3.8.2 hangs only full stops and commas (。、); use "allow-end".',
  'force-end': () =>
    'Unexpected "hanging-punctuation: force-end" on Japanese text: it hangs every full stop or comma at a line end, even when it fits inside the line. JLREQ § 3.8.2 hangs one only when it would otherwise have to move to the next line, which is "allow-end".',
});

const meta = { url: ruleUrl(name) };

function keywords(value) {
  if (/var\(|env\(|\$|@\{|#\{/i.test(value)) return [];
  return valueParser(value)
    .nodes.filter((n) => n.type === 'word')
    .map((n) => n.value.toLowerCase());
}

const rule = (primary, secondaryOptions) => (root, result) => {
  const valid = validateOptions(
    result,
    ruleName,
    { actual: primary, possible: [true] },
    {
      actual: secondaryOptions,
      possible: {
        assumeJapanese: [true, false],
        ignoreSelectors: [isStringOrRegExp],
        ignore: CHECKS,
      },
      optional: true,
    },
  );
  if (!valid) return;
  const ignore = new Set([secondaryOptions?.ignore ?? []].flat());

  root.walkDecls(/^hanging-punctuation$/i, (decl) => {
    const found = keywords(decl.value).filter((k) => CHECKS.includes(k) && !ignore.has(k));
    if (!found.length) return;
    if (isIgnoredSelector(decl, secondaryOptions?.ignoreSelectors)) return;
    if (!isJapaneseContext(decl, secondaryOptions)) return;
    for (const k of CHECKS) {
      if (found.includes(k)) report({ message: messages[k](), node: decl, word: k, result, ruleName });
    }
  });
};

rule.ruleName = ruleName;
rule.messages = messages;
rule.meta = meta;

export default createPlugin(ruleName, rule);
