import js from '@eslint/js';
import { ignores, sharedRules } from '@haycerca/config/eslint';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  ignores,
  js.configs.recommended,
  tseslint.configs.recommended,
  sharedRules,
);
