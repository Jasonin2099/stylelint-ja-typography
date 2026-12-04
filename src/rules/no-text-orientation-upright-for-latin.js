import stylelint from 'stylelint';

import {
  DEFAULT_BODY_ELEMENTS,
  isBodySelector,
  isIgnoredSelector,
  isString,
  isStringOrRegExp,
  keyword,
  ruleName as ns,
  ruleUrl,
} from '../utils.js';

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint;

const name = 'no-text-orientation-upright-for-latin';
export const ruleName = ns(name);

export const messages = ruleMessages(ruleName, {
  rejected: (where) =>
    `Unexpected "text-orientation: upright" on ${where}: every Latin word and number in it is stacked letter by letter. JLREQ § 3.2.3 rotates words and sentences (the default "mixed"); set upright only on short runs such as acronyms, and use text-combine-upright for two-digit numbers.`,
});

const meta = { url: ruleUrl(name) };

const VERTICAL = new Set(['vertical-rl', 'vertical-lr', 'tb', 'tb-rl', 'tb-lr']);
const WRITING_MODE = /^(-webkit-)?writing-mode$/i;
const TEXT_ORIENTATION = /^(-webkit-)?text-orientation$/i;
const COMBINE = /^(-webkit-)?text-combine-upright$|^-webkit-text-combine$|^-ms-text-combine-horizontal$/i;

function lastDecl(container, re) {
  if (!container || !container.nodes) return null;
  return container.nodes.filter((n) => n.type === 'decl' && re.test(n.prop)).at(-1) ?? null;
}

/** The block itself, or a block it is nested in, switches to vertical text. */
function inVerticalBlock(decl) {
  for (let n = decl.parent; n && n.type !== 'root'; n = n.parent) {
    const wm = lastDecl(n, WRITING_MODE);
    if (wm) return VERTICAL.has(keyword(wm.value));
  }
  return false;
}

/** Tate-chu-yoko on the same element: the run is set horizontally, so orientation does not matter. */
function combinesUpright(decl) {
  const c = lastDecl(decl.parent, COMBINE);
  return !!c && !['none', 'initial', 'unset', 'revert', 'revert-layer', 'inherit'].includes(keyword(c.value));
}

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

  const bodyElements = (secondaryOptions?.bodyElements ?? DEFAULT_BODY_ELEMENTS).map((e) => e.toLowerCase());

  root.walkDecls(TEXT_ORIENTATION, (decl) => {
    if (keyword(decl.value) !== 'upright') return;
    if (isIgnoredSelector(decl, secondaryOptions?.ignoreSelectors)) return;
    if (combinesUpright(decl)) return;
    let where = null;
    if (inVerticalBlock(decl)) where = 'a vertical text block';
    else if (decl.parent?.type === 'rule' && decl.parent.selectors.some((s) => isBodySelector(s, bodyElements)))
      where = 'body text';
    if (!where) return;
    report({ message: messages.rejected(where), node: decl, word: decl.value.trim(), result, ruleName });
  });
};

rule.ruleName = ruleName;
rule.messages = messages;
rule.meta = meta;

export default createPlugin(ruleName, rule);
