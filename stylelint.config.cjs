module.exports = {
  customSyntax: 'postcss-scss',
  plugins: [
    'stylelint-scss',
  ],
  rules: {
    'declaration-block-no-duplicate-properties': [
      true,
      { ignore: ['consecutive-duplicates-with-different-values'] },
    ],
    'scss/at-rule-no-unknown': true,
    // BEM: kebab-case block, optional __element and --modifier (no camelCase or snake_case).
    // The stylelint-scss version resolves `&__element` / `&--modifier`; core stylelint 17 dropped that option.
    'scss/selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      {
        resolveNestedSelectors: true,
        message: 'Use BEM class names: block__element--modifier in kebab-case',
      },
    ],
    // Colours come from config/_settings.scss
    'color-named': 'never',
    'color-no-hex': true,
    // Animate the properties that change, not `all`
    'declaration-property-value-disallowed-list': {
      '/^(-webkit-|-o-)?transition$/': ['/\\ball\\b/'],
    },
    // Breakpoints go through @include media-breakpoint-up(...)
    'media-feature-name-disallowed-list': ['min-width', 'max-width'],
  },
  overrides: [
    {
      files: ['assets/styles/config/**/*.scss'],
      rules: { 'color-no-hex': null },
    },
  ],
};
