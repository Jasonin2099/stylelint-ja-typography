import fontFeatureSettingsKeepInherited from './rules/font-feature-settings-keep-inherited.js';
import hangingPunctuationJapanese from './rules/hanging-punctuation-japanese.js';
import keepAllNeedsOverflowWrap from './rules/keep-all-needs-overflow-wrap.js';
import lineHeightJapaneseMinimum from './rules/line-height-japanese-minimum.js';
import noBreakAllOnMixedText from './rules/no-break-all-on-mixed-text.js';
import noLetterSpacingOnBodyText from './rules/no-letter-spacing-on-body-text.js';
import noLineBreakAnywhere from './rules/no-line-break-anywhere.js';
import noLocalizedNameInLocal from './rules/no-localized-name-in-local.js';
import noMsGothicFirst from './rules/no-ms-gothic-first.js';
import noObsoleteWritingMode from './rules/no-obsolete-writing-mode.js';
import noPaltOnBodyText from './rules/no-palt-on-body-text.js';
import noSyntheticItalic from './rules/no-synthetic-italic.js';
import noTextOrientationUprightForLatin from './rules/no-text-orientation-upright-for-latin.js';
import paltVpalMatchWritingMode from './rules/palt-vpal-match-writing-mode.js';
import preferFontKerning from './rules/prefer-font-kerning.js';
import preferFontVariantEastAsian from './rules/prefer-font-variant-east-asian.js';
import rubyPositionVertical from './rules/ruby-position-vertical.js';
import textAutospaceInitialValue from './rules/text-autospace-initial-value.js';
import textCombineUprightSupported from './rules/text-combine-upright-supported.js';
import textEmphasisPositionJapanese from './rules/text-emphasis-position-japanese.js';
import textJustifyJapanese from './rules/text-justify-japanese.js';
import textSpacingTrimValue from './rules/text-spacing-trim-value.js';

// Each rule module exports a Stylelint plugin created with createPlugin().
// See docs/rules/ for documentation.
const plugins = [
  fontFeatureSettingsKeepInherited,
  hangingPunctuationJapanese,
  keepAllNeedsOverflowWrap,
  lineHeightJapaneseMinimum,
  noBreakAllOnMixedText,
  noLetterSpacingOnBodyText,
  noLineBreakAnywhere,
  noLocalizedNameInLocal,
  noMsGothicFirst,
  noObsoleteWritingMode,
  noPaltOnBodyText,
  noSyntheticItalic,
  noTextOrientationUprightForLatin,
  paltVpalMatchWritingMode,
  preferFontKerning,
  preferFontVariantEastAsian,
  rubyPositionVertical,
  textAutospaceInitialValue,
  textCombineUprightSupported,
  textEmphasisPositionJapanese,
  textJustifyJapanese,
  textSpacingTrimValue,
];

export default plugins;
