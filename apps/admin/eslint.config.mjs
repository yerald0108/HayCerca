import { ignores, sharedRules } from '@haycerca/config/eslint';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';
import { defineConfig } from 'eslint/config';

export default defineConfig([ignores, ...nextVitals, ...nextTypeScript, sharedRules]);
