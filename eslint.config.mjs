import eslint from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import typescript from 'typescript-eslint';

const BLOCKS = ['block-like', 'multiline-expression', 'multiline-const', 'multiline-let'];

export default typescript.config(
  { ignores: ['dist', 'release', 'node_modules', 'tests/smoke'] },
  eslint.configs.recommended,
  ...typescript.configs.recommended,
  prettier,
  {
    files: ['**/*.ts'],
    plugins: { '@stylistic': stylistic },
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      'no-undef': 'off', // TypeScript checks this
      'id-length': [
        'error',
        { min: 2, exceptions: ['x', 'y', 'i', '$', '_'], properties: 'never' },
      ],
      'max-statements-per-line': ['error', { max: 1 }],
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: BLOCKS },
        { blankLine: 'always', prev: BLOCKS, next: '*' },
        { blankLine: 'always', prev: ['const', 'let'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let'], next: ['const', 'let', 'if'] },
        { blankLine: 'any', prev: '*', next: 'if' },
        { blankLine: 'always', prev: 'block-like', next: '*' },
        { blankLine: 'any', prev: 'if', next: 'if' },
        { blankLine: 'always', prev: '*', next: ['export', 'function', 'class'] },
        { blankLine: 'any', prev: 'export', next: 'export' },
        { blankLine: 'any', prev: ['case', 'default'], next: ['case', 'default'] },
      ],
      '@stylistic/lines-between-class-members': [
        'error',
        'always',
        { exceptAfterSingleLine: true },
      ],
    },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: { globals: globals.node },
  },
);
