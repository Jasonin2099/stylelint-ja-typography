import type { Config } from 'stylelint';

import type { JaTypographyPlugin, Rules } from '../index.js';

export type RecommendedConfig = Config & {
  plugins: JaTypographyPlugin[];
  rules: Rules;
};

declare const recommended: RecommendedConfig;

export default recommended;
