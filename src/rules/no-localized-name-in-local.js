import stylelint from 'stylelint';
import valueParser from 'postcss-value-parser';

import { isStringOrRegExp, matchesAny, ruleName as ns, ruleUrl } from '../utils.js';

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint;

const name = 'no-localized-name-in-local';
export const ruleName = ns(name);

/**
 * Japanese localized full names of common system fonts →
 * [US English full name, PostScript name]. Only names whose English
 * counterparts are well established; anything else gets the generic message.
 */
export const KNOWN_NAMES = new Map([
  ['游ゴシック light', ['Yu Gothic Light', 'YuGothic-Light']],
  ['游ゴシック regular', ['Yu Gothic Regular', 'YuGothic-Regular']],
  ['游ゴシック medium', ['Yu Gothic Medium', 'YuGothic-Medium']],
  ['游ゴシック bold', ['Yu Gothic Bold', 'YuGothic-Bold']],
  ['メイリオ', ['Meiryo', 'Meiryo']],
  ['メイリオ ボールド', ['Meiryo Bold', 'Meiryo-Bold']],
  ['ｍｓ ゴシック', ['MS Gothic', 'MS-Gothic']],
  ['ｍｓ ｐゴシック', ['MS PGothic', 'MS-PGothic']],
  ['ｍｓ 明朝', ['MS Mincho', 'MS-Mincho']],
  ['ｍｓ ｐ明朝', ['MS PMincho', 'MS-PMincho']],
  ['ヒラギノ角ゴ pro w3', ['Hiragino Kaku Gothic Pro W3', 'HiraKakuPro-W3']],
  ['ヒラギノ角ゴ pro w6', ['Hiragino Kaku Gothic Pro W6', 'HiraKakuPro-W6']],
  ['ヒラギノ角ゴ pron w3', ['Hiragino Kaku Gothic ProN W3', 'HiraKakuProN-W3']],
  ['ヒラギノ角ゴ pron w6', ['Hiragino Kaku Gothic ProN W6', 'HiraKakuProN-W6']],
  ['ヒラギノ明朝 pron w3', ['Hiragino Mincho ProN W3', 'HiraMinProN-W3']],
  ['ヒラギノ明朝 pron w6', ['Hiragino Mincho ProN W6', 'HiraMinProN-W6']],
  ...['W0', 'W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9'].map((w) => [
    `ヒラギノ角ゴシック ${w.toLowerCase()}`,
    [`Hiragino Sans ${w}`, `HiraginoSans-${w}`],
  ]),
]);

// Kana, CJK ideographs, CJK symbols and punctuation, full-width forms.
const JAPANESE_RE = /[\u3000-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/u;

export const messages = ruleMessages(ruleName, {
  rejected: (font, suggestion) =>
    `Unexpected localized font name "${font}" in local(): CSS Fonts 4 matches local() only against the PostScript name and the US English full name, so a conforming browser skips it` +
    (suggestion
      ? `. Use local("${suggestion[0]}"), local("${suggestion[1]}") instead.`
      : '. Use the US English full name and the PostScript name instead.'),
});

const meta = { url: ruleUrl(name) };

/** Font names in the local() functions of a src value: [{ font, node }]. */
function localNames(value) {
  const found = [];
  valueParser(value).walk((node) => {
    if (node.type !== 'function' || node.value.toLowerCase() !== 'local') return;
    const args = node.nodes.filter((n) => n.type !== 'comment');
    const font =
      args.length === 1 && args[0].type === 'string'
        ? args[0].value
        : args
            .filter((n) => n.type === 'word' || n.type === 'space')
            .map((n) => (n.type === 'space' ? ' ' : n.value))
            .join('');
    found.push({ font: font.trim().replace(/\s+/g, ' '), node });
    return false;
  });
  return found;
}

const rule = (primary, secondaryOptions) => (root, result) => {
  const valid = validateOptions(
    result,
    ruleName,
    { actual: primary, possible: [true] },
    {
      actual: secondaryOptions,
      possible: { ignoreFonts: [isStringOrRegExp] },
      optional: true,
    },
  );
  if (!valid) return;
  const ignoreFonts = [secondaryOptions?.ignoreFonts ?? []].flat();

  root.walkAtRules(/^font-face$/i, (atRule) => {
    atRule.walkDecls(/^src$/i, (decl) => {
      if (/var\(|env\(|\$|@\{|#\{/i.test(decl.value)) return;
      for (const { font, node } of localNames(decl.value)) {
        if (!JAPANESE_RE.test(font) || matchesAny(font, ignoreFonts)) continue;
        const key = font.toLowerCase();
        report({
          message: messages.rejected(font, KNOWN_NAMES.get(key)),
          node: decl,
          index: decl.prop.length + (decl.raws.between ?? ':').length + node.sourceIndex,
          endIndex:
            decl.prop.length + (decl.raws.between ?? ':').length + node.sourceEndIndex,
          result,
          ruleName,
        });
      }
    });
  });
};

rule.ruleName = ruleName;
rule.messages = messages;
rule.meta = meta;

export default createPlugin(ruleName, rule);
