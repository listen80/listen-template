const standard = require('eslint-config-standard-flat')

module.exports = [
  {
    ignores: ['public/**']
  },
  standard.default || standard,
  {
    files: ['src/**/*.js', 'test/**/*.js'],
    languageOptions: {
      sourceType: 'commonjs'
    },
    rules: {
      'no-debugger': 'warn',
      'comma-dangle': ['warn', 'always-multiline'],
      'no-extra-semi': 'error',
      camelcase: 'off',
      'no-new-func': 'off',
      'no-unused-vars': 'warn',
      'no-new': 'warn',
      'no-duplicate-imports': 'error'
    }
  }
]
