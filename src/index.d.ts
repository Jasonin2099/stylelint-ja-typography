import type { ConfigRuleSettings, Plugin as StylelintPlugin, Rule, Severity } from 'stylelint';

/** A selector, font name or other pattern: a string, a `/regex/` string, or a `RegExp`. */
export type StringOrRegExp = string | RegExp;

/** Stylelint accepts a single value or a list for most secondary options. */
export type OneOrMany<T> = T | T[];

/**
 * Secondary options Stylelint itself reads on every rule
 * (`severity`, `message`, `disableFix`, …).
 */
export interface StylelintRuleOptions {
  severity?: Severity;
  message?: string | ((...args: unknown[]) => string);
  url?: string;
  reportDisables?: boolean;
  disableFix?: boolean;
}

export interface FontFeatureSettingsKeepInheritedOptions extends StylelintRuleOptions {
  /** OpenType tags to watch. Replaces the default Japanese feature list. */
  features?: OneOrMany<string>;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface HangingPunctuationJapaneseOptions extends StylelintRuleOptions {
  assumeJapanese?: boolean;
  ignore?: OneOrMany<'first' | 'last' | 'force-end'>;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface KeepAllNeedsOverflowWrapOptions extends StylelintRuleOptions {
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface LineHeightJapaneseMinimumOptions extends StylelintRuleOptions {
  /** Smallest accepted line height as a multiple of the font size (1–3). Default `1.5`. */
  minimum?: number;
  assumeJapanese?: boolean;
  bodyElements?: OneOrMany<string>;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface NoBreakAllOnMixedTextOptions extends StylelintRuleOptions {
  assumeJapanese?: boolean;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface NoLetterSpacingOnBodyTextOptions extends StylelintRuleOptions {
  /** Widest accepted spacing in em (0–1). Default `0.05`. */
  maximum?: number;
  assumeJapanese?: boolean;
  bodyElements?: OneOrMany<string>;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface NoLineBreakAnywhereOptions extends StylelintRuleOptions {
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface NoLocalizedNameInLocalOptions extends StylelintRuleOptions {
  ignoreFonts?: OneOrMany<StringOrRegExp>;
}

export interface NoMsGothicFirstOptions extends StylelintRuleOptions {
  /** Default `true`: skip lists that include `monospace`. */
  ignoreMonospace?: boolean;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface NoPaltOnBodyTextOptions extends StylelintRuleOptions {
  bodyElements?: OneOrMany<string>;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface NoSyntheticItalicOptions extends StylelintRuleOptions {
  assumeJapanese?: boolean;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface NoTextOrientationUprightForLatinOptions extends StylelintRuleOptions {
  bodyElements?: OneOrMany<string>;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface RubyPositionVerticalOptions extends StylelintRuleOptions {
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface TextAutospaceInitialValueOptions extends StylelintRuleOptions {
  assumeJapanese?: boolean;
  requireOnRoot?: boolean;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface TextEmphasisPositionJapaneseOptions extends StylelintRuleOptions {
  assumeJapanese?: boolean;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface TextJustifyJapaneseOptions extends StylelintRuleOptions {
  assumeJapanese?: boolean;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

export interface TextSpacingTrimValueOptions extends StylelintRuleOptions {
  ignore?: OneOrMany<'unsupported' | 'draft' | 'invalid'>;
  ignoreSelectors?: OneOrMany<StringOrRegExp>;
}

/** Rules whose only option is the primary `true`. */
export type PrimaryOnlyOptions = StylelintRuleOptions;

/**
 * Secondary options for every rule, keyed by the un-namespaced rule name.
 * Keep in sync with `src/rules/` and `docs/rules/`.
 */
export interface RuleSecondaryOptions {
  'font-feature-settings-keep-inherited': FontFeatureSettingsKeepInheritedOptions;
  'hanging-punctuation-japanese': HangingPunctuationJapaneseOptions;
  'keep-all-needs-overflow-wrap': KeepAllNeedsOverflowWrapOptions;
  'line-height-japanese-minimum': LineHeightJapaneseMinimumOptions;
  'no-break-all-on-mixed-text': NoBreakAllOnMixedTextOptions;
  'no-letter-spacing-on-body-text': NoLetterSpacingOnBodyTextOptions;
  'no-line-break-anywhere': NoLineBreakAnywhereOptions;
  'no-localized-name-in-local': NoLocalizedNameInLocalOptions;
  'no-ms-gothic-first': NoMsGothicFirstOptions;
  'no-obsolete-writing-mode': PrimaryOnlyOptions;
  'no-palt-on-body-text': NoPaltOnBodyTextOptions;
  'no-synthetic-italic': NoSyntheticItalicOptions;
  'no-text-orientation-upright-for-latin': NoTextOrientationUprightForLatinOptions;
  'palt-vpal-match-writing-mode': PrimaryOnlyOptions;
  'prefer-font-kerning': PrimaryOnlyOptions;
  'prefer-font-variant-east-asian': PrimaryOnlyOptions;
  'ruby-position-vertical': RubyPositionVerticalOptions;
  'text-autospace-initial-value': TextAutospaceInitialValueOptions;
  'text-combine-upright-supported': PrimaryOnlyOptions;
  'text-emphasis-position-japanese': TextEmphasisPositionJapaneseOptions;
  'text-justify-japanese': TextJustifyJapaneseOptions;
  'text-spacing-trim-value': TextSpacingTrimValueOptions;
}

export type ShortRuleName = keyof RuleSecondaryOptions;

export type RuleName = `ja-typography/${ShortRuleName}`;

export type RuleConfig<N extends ShortRuleName> = ConfigRuleSettings<true, RuleSecondaryOptions[N]>;

/** Stylelint `rules` entries for this plugin. */
export type Rules = {
  [N in ShortRuleName as `ja-typography/${N}`]?: RuleConfig<N>;
};

export interface JaTypographyPlugin extends StylelintPlugin {
  ruleName: RuleName;
  rule: Rule<true, RuleSecondaryOptions[ShortRuleName]>;
}

declare const plugins: JaTypographyPlugin[];

export default plugins;
