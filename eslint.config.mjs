import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  {ignores: ['dist/**', 'demo/dist/**', 'node_modules/**']},
  ...tseslint.configs.recommended,
  {rules: {'@typescript-eslint/no-unused-vars': ['error', {argsIgnorePattern: '^_', varsIgnorePattern: '^_'}]}},
  {...reactHooks.configs.flat['recommended-latest'], files: ['src/**/*.{ts,tsx}', 'demo/**/*.{ts,tsx}']},
);
