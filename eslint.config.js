import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import prettier from 'eslint-config-prettier/flat';
import importPlugin from 'eslint-plugin-import';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import typescript from 'typescript-eslint';

const controlStatements = [
    'if',
    'return',
    'for',
    'while',
    'do',
    'switch',
    'try',
    'throw',
];
const paddingAroundControl = [
    ...controlStatements.flatMap((stmt) => [
        { blankLine: 'always', prev: '*', next: stmt },
        { blankLine: 'always', prev: stmt, next: '*' },
    ]),
];

const MAX_FILE_LINES = 350;

// Files that were over the limit when it was added. Remove a file once it is
// split; never add one.
const filesStillToSplit = [
    'resources/js/components/coaches/active-coaches-table.tsx',
    'resources/js/components/coaches/playing-achievements-section.tsx',
    'resources/js/components/coaches/print/sections/coach-playing-achievements-section.tsx',
    'resources/js/components/coaches/print/sections/coach-promotions-section.tsx',
    'resources/js/components/coaches/promotions-tab.tsx',
    'resources/js/components/data-table/filter-pill.tsx',
    'resources/js/components/data-table/listing-layout.tsx',
    'resources/js/components/date-picker.tsx',
    'resources/js/components/members/archived-member-action-dialog.tsx',
    'resources/js/components/members/delete-member-dialog.tsx',
    'resources/js/components/members/member-import-dialog.tsx',
    'resources/js/components/members/member-media-tab.tsx',
    'resources/js/components/members/member-performance-tab.tsx',
    'resources/js/components/members/member-quick-view.tsx',
    'resources/js/components/members/members-table.tsx',
    'resources/js/components/members/participation-media-sheet.tsx',
    'resources/js/components/members/promotions-tab.tsx',
    'resources/js/components/shared/change-log.tsx',
    'resources/js/components/teams/add-member-dialog.tsx',
    'resources/js/components/teams/backfill-members-dialog.tsx',
    'resources/js/components/teams/coach-quick-view.tsx',
    'resources/js/components/teams/team-incharge-panel.tsx',
    'resources/js/components/teams/team-quick-view.tsx',
    'resources/js/components/teams/teams-table.tsx',
    'resources/js/components/two-factor-setup-modal.tsx',
    'resources/js/pages/audit-logs/index.tsx',
    'resources/js/pages/coaches/create.tsx',
    'resources/js/pages/coaches/edit.tsx',
    'resources/js/pages/coaches/index.tsx',
    'resources/js/pages/coaches/show.tsx',
    'resources/js/pages/dashboard.tsx',
    'resources/js/pages/events/show.tsx',
    'resources/js/pages/external-coach/athletes/show.tsx',
    'resources/js/pages/external-coach/attendance/index.tsx',
    'resources/js/pages/external-coach/dashboard.tsx',
    'resources/js/pages/external-coach/performance/index.tsx',
    'resources/js/pages/external-coaches/assignments.tsx',
    'resources/js/pages/external-coaches/create.tsx',
    'resources/js/pages/external-coaches/index.tsx',
    'resources/js/pages/external-coaching-assignments/form.tsx',
    'resources/js/pages/external-coaching-assignments/index.tsx',
    'resources/js/pages/external-training-attendances/index.tsx',
    'resources/js/pages/external-training-attendances/show.tsx',
    'resources/js/pages/incharges/index.tsx',
    'resources/js/pages/incharges/print.tsx',
    'resources/js/pages/incharges/show.tsx',
    'resources/js/pages/members/create.tsx',
    'resources/js/pages/members/edit.tsx',
    'resources/js/pages/members/index.tsx',
    'resources/js/pages/members/print-preview.tsx',
    'resources/js/pages/reports/achievement-history.tsx',
    'resources/js/pages/reports/medals.tsx',
    'resources/js/pages/reports/medals/print.tsx',
    'resources/js/pages/reports/player-performance-ranking.tsx',
    'resources/js/pages/reports/show.tsx',
    'resources/js/pages/settings/game-levels/index.tsx',
    'resources/js/pages/settings/sports/show.tsx',
    'resources/js/pages/sports-calendars/form.tsx',
    'resources/js/pages/sports-calendars/index.tsx',
    'resources/js/pages/teams/index.tsx',
    'resources/js/pages/teams/print.tsx',
    'resources/js/pages/tournaments/edit.tsx',
    'resources/js/pages/tournaments/index.tsx',
    'resources/js/pages/tournaments/show.tsx',
    'resources/js/pages/training-venues/index.tsx',
];

/** @type {import('eslint').Linter.Config[]} */
export default [
    js.configs.recommended,
    reactHooks.configs.flat['recommended-latest'],
    ...typescript.configs.recommended,
    {
        ...react.configs.flat.recommended,
        ...react.configs.flat['jsx-runtime'],
        languageOptions: {
            globals: {
                ...globals.browser,
            },
        },
        rules: {
            'react/react-in-jsx-scope': 'off',
            'react/prop-types': 'off',
            'react/no-unescaped-entities': 'off',
        },
        settings: {
            react: {
                version: 'detect',
            },
        },
    },
    {
        plugins: {
            import: importPlugin,
        },
        settings: {
            'import/resolver': {
                typescript: {
                    alwaysTryTypes: true,
                    project: './tsconfig.json',
                },
                node: true,
            },
        },
        rules: {
            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/consistent-type-imports': [
                'error',
                {
                    prefer: 'type-imports',
                    fixStyle: 'separate-type-imports',
                },
            ],
            'import/order': [
                'error',
                {
                    groups: [
                        'builtin',
                        'external',
                        'internal',
                        'parent',
                        'sibling',
                        'index',
                    ],
                    alphabetize: { order: 'asc', caseInsensitive: true },
                },
            ],
            'import/consistent-type-specifier-style': [
                'error',
                'prefer-top-level',
            ],
        },
    },
    {
        plugins: {
            '@stylistic': stylistic,
        },
        rules: {
            '@stylistic/brace-style': [
                'error',
                '1tbs',
                { allowSingleLine: false },
            ],
            '@stylistic/padding-line-between-statements': [
                'error',
                ...paddingAroundControl,
            ],
        },
    },
    {
        ignores: [
            'vendor',
            'node_modules',
            'public',
            'bootstrap/ssr',
            'tailwind.config.js',
            'vite.config.ts',
            'resources/js/actions/**',
            'resources/js/components/ui/*',
            'resources/js/routes/**',
            'resources/js/wayfinder/**',
        ],
    },
    prettier,
    {
        plugins: {
            '@stylistic': stylistic,
        },
        rules: {
            curly: ['error', 'all'],
            '@stylistic/brace-style': [
                'error',
                '1tbs',
                { allowSingleLine: false },
            ],
        },
    },
    {
        files: ['resources/js/**/*.{ts,tsx}'],
        ignores: filesStillToSplit,
        rules: {
            'max-lines': ['error', { max: MAX_FILE_LINES }],
        },
    },
];
