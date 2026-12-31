import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

// Dependency arrows point downward only: app -> ai -> engine -> cards.
const noUi = [
  { group: ['react', 'react-dom', 'react/*', 'react-dom/*'], message: 'No React outside app/.' },
  { group: ['@optcg/app', '@optcg/app/*'], message: 'Nothing depends on app/.' },
];
const enginePublicOnly = {
  group: [
    '@optcg/engine/*',
    '@optcg/ai/*',
    '!@optcg/ai/worker',
    '!@optcg/ai/drills',
    '!@optcg/ai/review',
    '**/engine/src/*',
    '**/ai/src/*',
  ],
  message: 'Import the package public API (@optcg/engine, @optcg/ai), never its internals.',
};

// Full-state engine functions (ADR 0005, M2-12). The AI and the UI see only views: these are
// allowed only in the app's session store and in AI search over its own determinized states.
// M2-20: the names below either read a GameState or hand one out, so a GameState value stays inside
// the store (and AI search) as far as lint can see.
const fullState = {
  name: '@optcg/engine',
  importNames: [
    'queries',
    'legalActions',
    'whyNot',
    'preview',
    'autoSkip',
    'reduce',
    'replay',
    'createGame',
    'createFromScenario',
    'project',
    'projectEvents',
    'actionFromView',
    'previewFromView',
    'projectForSearch',
    'determinize',
    'checkInvariants',
    'summaryHash',
    'cardsVersionOf',
    'startRecord',
    'appendAction',
    'GameState',
    'Step',
  ],
  message:
    'Full-state engine calls (and GameState values) are allowed only in app/src/session/ (the store) and ai/src/search/ (determinized states). Use views, view actions and previewFromView() through the store.',
};
// M2-20: a dynamic import would bypass the rule above.
const noDynamicEngine = {
  selector: 'ImportExpression[source.value=/^@optcg\\/engine/]',
  message:
    'Dynamic import of @optcg/engine is allowed only in app/src/session/ and ai/src/search/ (M2-20).',
};

// The tutorial's timing log never leaves the browser (usability-plan §7.1): no beacon anywhere in
// the app, and no `fetch` outside the art loader, the service worker and the sound player.
const noBeacon = {
  object: 'navigator',
  property: 'sendBeacon',
  message: 'Nothing is sent anywhere: the timing log and progress stay on this device.',
};
const noFetch = {
  name: 'fetch',
  message:
    'fetch is allowed only in app/src/art/, the service worker and the sound player (usability-plan §7.1).',
};

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'docs/**',
      '.cache/**',
      '.claude/**',
      'server/src/cards.gen.ts',
      'server/.wrangler/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['cards/src/**/*.ts', 'cards/effects/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...noUi,
            {
              group: ['@optcg/engine', '@optcg/engine/*', '@optcg/ai', '@optcg/ai/*'],
              message: 'cards/ depends on nothing.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['engine/src/**/*.ts'],
    languageOptions: { globals: {} },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...noUi,
            { group: ['@optcg/ai', '@optcg/ai/*'], message: 'engine/ must not know about ai/.' },
          ],
        },
      ],
      'no-restricted-globals': ['error', 'window', 'document', 'Date', 'localStorage', 'navigator'],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use the seeded RNG in state.' },
      ],
    },
  },
  {
    files: ['ai/src/**/*.ts'],
    ignores: ['ai/src/search/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [fullState], patterns: [...noUi, enginePublicOnly] },
      ],
      'no-restricted-syntax': ['error', noDynamicEngine],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use a seeded RNG.' },
      ],
    },
  },
  {
    files: ['app/src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'no-restricted-imports': ['error', { paths: [fullState], patterns: [enginePublicOnly] }],
      'no-restricted-syntax': ['error', noDynamicEngine],
      'no-restricted-properties': ['error', noBeacon],
      'no-restricted-globals': ['error', noFetch],
    },
  },
  {
    // M7-R3: every line the coach UI speaks is tagged `coach`, so the interruption-contract tests
    // can see it (the default source is `game`, which they treat as the game talking).
    files: ['app/src/play/coach/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        noDynamicEngine,
        {
          selector: "CallExpression[callee.property.name='announce']",
          message: 'The coach UI speaks through ctl.coachAnnounce(text) (source coach), M7-R3.',
        },
        {
          selector: "CallExpression[callee.property.name='alert'][arguments.length=1]",
          message: "The coach UI alerts with source 'coach': ctl.alert(text, 'coach'), M7-R3.",
        },
      ],
    },
  },
  {
    // (The sound player fetches the game's own recordings, from this site alone.)
    files: ['app/src/art/**/*.{ts,tsx}', 'app/src/sw.ts', 'app/src/sound/player.ts'],
    rules: { 'no-restricted-globals': 'off' },
  },
  {
    files: ['ai/src/search/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [...noUi, enginePublicOnly] }],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use a seeded RNG.' },
      ],
    },
  },
  {
    // Friend play's mirror stands in for a session: it makes a state from the seat's own search view.
    files: ['app/src/session/**/*.{ts,tsx}', 'app/src/friends/mirror.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [enginePublicOnly] }],
      'no-restricted-syntax': 'off',
    },
  },
  {
    // Friend play's server (ADR 0017): it runs the engine, and imports only @optcg/engine,
    // @optcg/cards and the pure app/src/session/ module. No UI, no AI, no other app code.
    files: ['server/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...noUi,
            { group: ['@optcg/ai', '@optcg/ai/*'], message: 'The server does not use ai/.' },
            enginePublicOnly,
            {
              group: ['**/app/src/**', '!**/app/src/session', '!**/app/src/session/**'],
              message: 'The server may import only app/src/session/ from the app.',
            },
          ],
        },
      ],
    },
  },
);
