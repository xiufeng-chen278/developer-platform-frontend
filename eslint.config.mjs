import stylisticPlugin from '@stylistic/eslint-plugin';
import importPlugin from 'eslint-plugin-import';
import prettierPlugin from 'eslint-plugin-prettier';
import tsEslint from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import nextPlugin from '@next/eslint-plugin-next';

const eslintConfig = [
    {
        ignores: ['svg/icons/*.tsx'],
    },
    nextPlugin.configs['core-web-vitals'],
    {
        files: ['**/*.ts', '**/*.tsx'],
        languageOptions: {
            parser: tsParser,
            parserOptions: {
                ecmaVersion: 'latest',
                sourceType: 'module',
                ecmaFeatures: {
                    jsx: true,
                },
            },
        },
        plugins: {
            prettier: prettierPlugin,
            import: importPlugin,
            '@stylistic': stylisticPlugin,
            '@typescript-eslint': tsEslint,
        },
        rules: {
            // TypeScript 规则
            '@typescript-eslint/no-unused-vars': [
                'error',
                { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
            ],
            '@typescript-eslint/no-explicit-any': 'warn',
            '@typescript-eslint/no-unused-expressions': [
                'error',
                { allowShortCircuit: true, allowTernary: true },
            ],
            '@typescript-eslint/prefer-as-const': 'error',
            '@typescript-eslint/no-require-imports': 'warn',
            '@typescript-eslint/no-empty-function': 'warn',
            '@typescript-eslint/no-empty-interface': 'warn',

            // 导入语句规则
            'import/no-duplicates': 'error',
            'import/no-unused-modules': 'error',
            'import/no-absolute-path': 'error',
            'import/order': [
                'error',
                {
                    groups: [
                        ['builtin', 'external'],
                        'internal',
                        ['parent', 'sibling', 'index'],
                    ],
                    pathGroups: [
                        {
                            pattern: '{react,react-dom,next,next/**}',
                            group: 'external',
                            position: 'before',
                        },
                        {
                            pattern: '@/**',
                            group: 'internal',
                            position: 'before',
                        },
                    ],
                    pathGroupsExcludedImportTypes: ['builtin'],
                    'newlines-between': 'always',
                    alphabetize: {
                        order: 'asc',
                        caseInsensitive: true,
                    },
                },
            ],

            // 代码样式规则
            '@stylistic/lines-between-class-members': [
                'error',
                'always',
                { exceptAfterSingleLine: false },
            ],
            '@stylistic/padding-line-between-statements': [
                'error',
                {
                    blankLine: 'always',
                    prev: ['class', 'function', 'interface', 'type', 'export'],
                    next: '*',
                },
                { blankLine: 'always', prev: '*', next: 'return' },
                { blankLine: 'always', prev: 'block-like', next: '*' },
            ],

            // 代码质量规则
            'no-unused-labels': 'error',
            'no-unreachable': 'error',
            'no-console': ['error', { allow: ['warn', 'error'] }],
            'no-unused-vars': 'off', // 使用 TypeScript 版本

            // Prettier 集成
            'prettier/prettier': 'error',

            // Next.js 特殊配置
            '@next/next/no-page-custom-font': 'off',
        },
    },
];

export default eslintConfig;
