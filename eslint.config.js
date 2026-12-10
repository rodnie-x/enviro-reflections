const js = require('@eslint/js');
const browser = { window: 'readonly', document: 'readonly', localStorage: 'readonly', location: 'readonly',
  prompt: 'readonly', confirm: 'readonly', alert: 'readonly', setTimeout: 'readonly', console: 'readonly',
  URL: 'readonly', Intl: 'readonly', supabase: 'readonly' };
module.exports = [
  js.configs.recommended,
  { ignores: ['dist/**', 'node_modules/**'] },
  { files: ['app.js', 'utils.js', 'config.js'], languageOptions: { sourceType: 'script', globals: { ...browser, module: 'writable', globalThis: 'readonly' } },
    rules: { 'no-unused-vars': ['warn', { varsIgnorePattern: '^(exportPDF)$' }] } },
  { files: ['test/**', 'scripts/**', 'eslint.config.js'], languageOptions: { sourceType: 'commonjs', globals: { require: 'readonly', module: 'writable', __dirname: 'readonly', process: 'readonly', console: 'readonly' } } },
];
