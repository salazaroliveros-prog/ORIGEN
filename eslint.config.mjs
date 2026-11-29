import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const config = [
  {
    ignores: [
      '.next/**',
      'dist/**',
      'node_modules/**',
      'public/',
      'next-env.d.ts',
      '.vercel/',
      'coverage/**',
      'app/applet/**',
    ],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      // The app renders a few decorative images directly; keep this off so the
      // intentional usages do not block the build.
      '@next/next/no-img-element': 'off',
      // High-volume stylistic rules in this large codebase are surfaced as
      // warnings instead of build-blocking errors.
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      // React Compiler-style rules flag valid legacy patterns; warn only.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  {
    // Node.js build/maintenance scripts use CommonJS require() by design.
    files: ['scripts/**/*.js', 'test-playwright.js'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
];

export default config;