import { ignores, sharedRules } from '@haycerca/config/eslint';
import expoConfig from 'eslint-config-expo/flat.js';
import { defineConfig } from 'eslint/config';

export default defineConfig([ignores, expoConfig, sharedRules]);
