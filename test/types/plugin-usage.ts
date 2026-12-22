import type { Config } from 'stylelint';
import plugins, {
  type FontFeatureSettingsKeepInheritedOptions,
  type HangingPunctuationJapaneseOptions,
  type JaTypographyPlugin,
  type LineHeightJapaneseMinimumOptions,
  type NoLetterSpacingOnBodyTextOptions,
  type NoMsGothicFirstOptions,
  type RuleName,
  type Rules,
  type TextAutospaceInitialValueOptions,
  type TextSpacingTrimValueOptions,
} from 'stylelint-ja-typography';
import recommended, { type RecommendedConfig } from 'stylelint-ja-typography/recommended';

const pluginList: JaTypographyPlugin[] = plugins;
const firstName: RuleName = pluginList[0].ruleName;

const keepInherited: FontFeatureSettingsKeepInheritedOptions = {
  features: ['palt', 'liga'],
  ignoreSelectors: ['/^\\.a b$/'],
};

const hanging: HangingPunctuationJapaneseOptions = {
  assumeJapanese: true,
  ignore: ['force-end'],
  ignoreSelectors: ['blockquote'],
};

const lineHeight: LineHeightJapaneseMinimumOptions = {
  minimum: 1.7,
  assumeJapanese: true,
  bodyElements: ['p'],
  ignoreSelectors: ['/^\\.legal/'],
};

const letterSpacing: NoLetterSpacingOnBodyTextOptions = {
  maximum: 0,
  assumeJapanese: true,
  bodyElements: ['p', 'li'],
};

const msGothic: NoMsGothicFirstOptions = {
  ignoreMonospace: false,
  ignoreSelectors: ['.legacy-form', '/^\\.win9x/'],
};

const autospace: TextAutospaceInitialValueOptions = {
  assumeJapanese: true,
  requireOnRoot: true,
  ignoreSelectors: ['/\\.reset$/'],
};

const spacingTrim: TextSpacingTrimValueOptions = {
  ignore: ['unsupported', 'draft'],
  ignoreSelectors: ['/^\\.legacy/'],
};

const rules: Rules = {
  'ja-typography/font-feature-settings-keep-inherited': [true, keepInherited],
  'ja-typography/hanging-punctuation-japanese': [true, hanging],
  'ja-typography/keep-all-needs-overflow-wrap': [true, { ignoreSelectors: ['/^\\.ko/'] }],
  'ja-typography/line-height-japanese-minimum': [true, lineHeight],
  'ja-typography/no-break-all-on-mixed-text': [true, { assumeJapanese: true }],
  'ja-typography/no-letter-spacing-on-body-text': [true, letterSpacing],
  'ja-typography/no-line-break-anywhere': true,
  'ja-typography/no-localized-name-in-local': [true, { ignoreFonts: ['けいふぉんと', '/^自作/'] }],
  'ja-typography/no-ms-gothic-first': [true, msGothic],
  'ja-typography/no-obsolete-writing-mode': true,
  'ja-typography/no-palt-on-body-text': [true, { bodyElements: ['p'] }],
  'ja-typography/no-synthetic-italic': [true, { assumeJapanese: true, ignoreSelectors: ['.latin'] }],
  'ja-typography/no-text-orientation-upright-for-latin': [true, { bodyElements: ['p'] }],
  'ja-typography/palt-vpal-match-writing-mode': true,
  'ja-typography/prefer-font-kerning': [true],
  'ja-typography/prefer-font-variant-east-asian': null,
  'ja-typography/ruby-position-vertical': [true, { ignoreSelectors: ['.tate rtc'] }],
  'ja-typography/text-autospace-initial-value': [true, autospace],
  'ja-typography/text-combine-upright-supported': true,
  'ja-typography/text-emphasis-position-japanese': [true, { assumeJapanese: true }],
  'ja-typography/text-justify-japanese': [true, { assumeJapanese: false }],
  'ja-typography/text-spacing-trim-value': [true, spacingTrim],
};

const rec: RecommendedConfig = recommended;

const config: Config = {
  plugins: pluginList,
  rules,
  extends: ['stylelint-ja-typography/recommended'],
};

const fromRecommended: Config = rec;

void firstName;
void config;
