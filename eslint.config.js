// Expo ve Next.js uygulamaları aynı lint yapılandırmasını paylaşır.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['.next/**', 'dist/**', 'node_modules/**', 'supabase/**', 'public/**', 'assets/**', 'coverage/**'],
  },
]);
