import type { DefaultTheme, LocaleSpecificConfig } from 'vitepress'

export const META_URL = ''
export const META_TITLE = 'bieyuan Frontend Framework'
export const META_DESCRIPTION = 'The bieyuan Frontend Framework you will love'
// TODO: translation of this
// 'Intuitive, type safe, light and flexible Store for Vue'

export const enConfig: LocaleSpecificConfig<DefaultTheme.Config> = {
  description: META_DESCRIPTION,
  head: [
    ['meta', { property: 'og:url', content: META_URL }],
    ['meta', { property: 'og:description', content: META_DESCRIPTION }],
    ['meta', { property: 'twitter:url', content: META_URL }],
    ['meta', { property: 'twitter:title', content: META_TITLE }],
    ['meta', { property: 'twitter:description', content: META_DESCRIPTION }],
  ],

  themeConfig: {
    editLink: {
      pattern: 'https://github.com/bieyuan-fullstack/docs/issues',
      text: 'Suggest changes to this page',
    },

    outline: {
      label: 'On this page',
    },

    docFooter: {
      prev: 'Previous',
      next: 'Next',
    },

    nav: [
      {
        text: 'Introduction',
        link: '/en/introduction.html',
        activeMatch: '^/en/introduction.html',
      },
      {
        text: 'Get the Architecture',
        link: '/en/pricing.html',
        activeMatch: '^/en/pricing.html',
      },
      {
        text: 'Frontend',
        link: '/en/frontend/index.html',
        activeMatch: '^/en/frontend/',
      },
      {
        text: 'Backend',
        link: '/en/backend/index.html',
        activeMatch: '^/en/backend/',
      },
      // {
      //   text: 'Quick Start',
      //   link: '/en/getting-started.html',
      //   activeMatch: '^/en/getting-started.html',
      // },
      // {
      //   text: 'Reference Documentation',
      //   link: '/en/core-concepts/',
      //   activeMatch: '^/en/core-concepts/',
      // },
      {
        text: 'Related Links',
        items: [
          {
            text: 'Q&A',
            link: 'https://github.com/bieyuan-fullstack/docs/issues',
          },
          {
            text: 'Changelog',
            link: 'https://github.com/bieyuan-fullstack/docs',
          },
        ],
      },
    ],
    sidebar: {
      '/en/api/': [
        {
          text: 'packages',
          items: [
            { text: 'pinia', link: '/en/api/modules/pinia.html' },
            { text: '@pinia/nuxt', link: '/en/api/modules/pinia_nuxt.html' },
            {
              text: '@pinia/testing',
              link: '/en/api/modules/pinia_testing.html',
            },
          ],
        },
      ],
      '/en/': [
        {
          text: 'Introduction',
          items: [
            {
              text: 'What is 莂源 (bieyuan)?',
              link: '/en/introduction.html',
            },
            {
              text: 'Get the Architecture',
              link: '/en/pricing.html',
            },
            {
              text: 'Getting Started',
              link: '/en/getting-started.html',
            },
          ],
        },
        {
          text: 'Frontend',
          items: [
            {
              text: 'Frontend Overview',
              link: '/en/frontend/index.html',
            },
            {
              text: 'Vue3 Admin',
              link: '/en/frontend/admin.html',
              collapsed: true,
              items: [
                {
                  text: 'Component Levels',
                  link: '/en/frontend/admin/index.html',
                },
                {
                  text: 'Data Display Components',
                  link: '/en/frontend/admin/data.html',
                },
                {
                  text: 'Search and Form Components',
                  link: '/en/frontend/admin/form.html',
                },
                {
                  text: 'Overlay and Feedback Components',
                  link: '/en/frontend/admin/overlay.html',
                },
                {
                  text: 'Utility and Enhancement Components',
                  link: '/en/frontend/admin/utils.html',
                },
                {
                  text: 'App-Local Shared Components',
                  link: '/en/frontend/admin/local.html',
                },
                {
                  text: 'ByPlayer AI Player',
                  link: '/en/frontend/admin/byplayer.html',
                },
                {
                  text: 'Shared Methods',
                  link: '/en/frontend/admin/methods.html',
                },
                {
                  text: 'Overlay Usage',
                  link: '/en/frontend/admin/overlay-usage.html',
                },
                {
                  text: 'Permission Usage',
                  link: '/en/frontend/admin/permission.html',
                },
                {
                  text: 'Dictionary Usage',
                  link: '/en/frontend/admin/dict.html',
                },
                {
                  text: 'Config Parameters',
                  link: '/en/frontend/admin/config.html',
                },
                {
                  text: 'Icon Usage',
                  link: '/en/frontend/admin/icon.html',
                },
                {
                  text: 'Form Validation',
                  link: '/en/frontend/admin/validate.html',
                },
                {
                  text: 'Page Patterns',
                  link: '/en/frontend/admin/patterns.html',
                },
              ],
            },
            {
              text: 'React Native Mobile',
              link: '/en/frontend/react-native.html',
              collapsed: true,
              items: [
                { text: 'Status', link: '/en/frontend/react-native.html#status' },
                {
                  text: 'Structure and config',
                  link: '/en/frontend/react-native.html#structure',
                },
                { text: 'Request API', link: '/en/frontend/react-native.html#api' },
                {
                  text: 'Components',
                  link: '/en/frontend/react-native.html#components',
                },
                {
                  text: 'Running and packaging',
                  link: '/en/frontend/react-native.html#run',
                },
                {
                  text: 'Contract consumption',
                  link: '/en/frontend/react-native.html#contract',
                },
              ],
            },
            {
              text: 'Flutter',
              link: '/en/frontend/flutter.html',
              collapsed: true,
              items: [
                { text: 'Status', link: '/en/frontend/flutter.html#status' },
                {
                  text: 'Structure and routes',
                  link: '/en/frontend/flutter.html#structure',
                },
                { text: 'Components', link: '/en/frontend/flutter.html#components' },
                {
                  text: 'Contract and request layer',
                  link: '/en/frontend/flutter.html#contract',
                },
                {
                  text: 'Running and building',
                  link: '/en/frontend/flutter.html#run',
                },
                { text: 'Testing', link: '/en/frontend/flutter.html#test' },
              ],
            },
            {
              text: 'UniApp',
              link: '/en/frontend/uniapp.html',
              collapsed: true,
              items: [
                { text: 'Status', link: '/en/frontend/uniapp.html#status' },
                {
                  text: 'Structure and pages',
                  link: '/en/frontend/uniapp.html#structure',
                },
                { text: 'Request API', link: '/en/frontend/uniapp.html#api' },
                { text: 'Components', link: '/en/frontend/uniapp.html#components' },
                { text: 'Running and building', link: '/en/frontend/uniapp.html#run' },
                {
                  text: 'Contract and legacy assets',
                  link: '/en/frontend/uniapp.html#contract',
                },
              ],
            },
            {
              text: 'UniAppX',
              link: '/en/frontend/uniappx.html',
              collapsed: true,
              items: [
                { text: 'Status', link: '/en/frontend/uniappx.html#status' },
                {
                  text: 'Structure and pages',
                  link: '/en/frontend/uniappx.html#structure',
                },
                { text: 'Request API', link: '/en/frontend/uniappx.html#api' },
                { text: 'Components', link: '/en/frontend/uniappx.html#components' },
                {
                  text: 'Running and building',
                  link: '/en/frontend/uniappx.html#run',
                },
                {
                  text: 'Contract and legacy assets',
                  link: '/en/frontend/uniappx.html#contract',
                },
              ],
            },
            {
              text: 'HarmonyOS',
              link: '/en/frontend/harmony.html',
              collapsed: true,
              items: [
                { text: 'Status', link: '/en/frontend/harmony.html#status' },
                {
                  text: 'Structure and pages',
                  link: '/en/frontend/harmony.html#structure',
                },
                {
                  text: 'Network layer and models',
                  link: '/en/frontend/harmony.html#api',
                },
                {
                  text: 'Components',
                  link: '/en/frontend/harmony.html#components',
                },
                { text: 'Running and debugging', link: '/en/frontend/harmony.html#run' },
                { text: 'Packaging and release', link: '/en/frontend/harmony.html#package' },
              ],
            },
            {
              text: 'Kotlin Multiplatform',
              link: '/en/frontend/kmp.html',
              collapsed: true,
              items: [
                { text: 'Status', link: '/en/frontend/kmp.html#status' },
                { text: 'Structure', link: '/en/frontend/kmp.html#structure' },
                { text: 'Shared models', link: '/en/frontend/kmp.html#models' },
                {
                  text: 'Network layer and usage',
                  link: '/en/frontend/kmp.html#api',
                },
                { text: 'Build configuration', link: '/en/frontend/kmp.html#setup' },
                { text: 'Running and packaging', link: '/en/frontend/kmp.html#run' },
              ],
            },
            {
              text: 'NW.js Desktop',
              link: '/en/frontend/nwjs.html',
              collapsed: true,
              items: [
                { text: 'Status', link: '/en/frontend/nwjs.html#status' },
                { text: 'Structure', link: '/en/frontend/nwjs.html#structure' },
                { text: 'Running', link: '/en/frontend/nwjs.html#run' },
                { text: 'Components', link: '/en/frontend/nwjs.html#components' },
                { text: 'API and requests', link: '/en/frontend/nwjs.html#api' },
                { text: 'Packaging', link: '/en/frontend/nwjs.html#package' },
              ],
            },
            {
              text: 'Tauri Desktop',
              link: '/en/frontend/tauri.html',
              collapsed: true,
              items: [
                { text: 'Status', link: '/en/frontend/tauri.html#status' },
                { text: 'Structure', link: '/en/frontend/tauri.html#structure' },
                { text: 'Running', link: '/en/frontend/tauri.html#run' },
                { text: 'Components', link: '/en/frontend/tauri.html#components' },
                { text: 'API and requests', link: '/en/frontend/tauri.html#api' },
                { text: 'Packaging', link: '/en/frontend/tauri.html#package' },
              ],
            },
            {
              text: 'Electron Desktop',
              link: '/en/frontend/desktop.html',
              collapsed: true,
              items: [
                { text: 'Status', link: '/en/frontend/desktop.html#status' },
                { text: 'Structure', link: '/en/frontend/desktop.html#structure' },
                { text: 'Running', link: '/en/frontend/desktop.html#run' },
                { text: 'Components', link: '/en/frontend/desktop.html#components' },
                { text: 'API and requests', link: '/en/frontend/desktop.html#api' },
                { text: 'Packaging', link: '/en/frontend/desktop.html#package' },
              ],
            },
          ],
        },
        {
          text: 'Backend',
          items: [
            {
              text: 'Backend Overview',
              link: '/en/backend/index.html',
            },
            {
              text: 'Business AI (Enterprise)',
              link: '/en/backend/ai/index.html',
              collapsed: false,
              items: [
                {
                  text: 'Business AI Overview',
                  link: '/en/backend/ai/index.html',
                },
                {
                  text: 'Model Gateway',
                  link: '/en/backend/ai/gateway.html',
                },
                {
                  text: 'RAG Knowledge Base',
                  link: '/en/backend/ai/rag.html',
                },
                {
                  text: 'MCP Tools',
                  link: '/en/backend/ai/mcp.html',
                },
                {
                  text: 'AI Customer Support',
                  link: '/en/backend/ai/customer.html',
                },
                {
                  text: 'Data Q&A',
                  link: '/en/backend/ai/bi.html',
                },
                {
                  text: 'Marketing Content',
                  link: '/en/backend/ai/marketing.html',
                },
                {
                  text: 'Governance & Audit',
                  link: '/en/backend/ai/governance.html',
                },
                {
                  text: 'Deployment & Troubleshooting',
                  link: '/en/backend/ai/onboarding.html',
                },
              ],
            },
            {
              text: 'Java (Spring Cloud)',
              link: '/en/backend/java.html',
              collapsed: true,
              items: [
                {
                  text: 'Backend Development Guide',
                  link: '/en/backend/java/index.html',
                },
                {
                  text: 'Pagination',
                  link: '/en/backend/java/pagination.html',
                },
                {
                  text: 'Import and Export',
                  link: '/en/backend/java/excel.html',
                },
                {
                  text: 'Permission Control',
                  link: '/en/backend/java/permission.html',
                },
                {
                  text: 'Authentication and Login',
                  link: '/en/backend/java/auth.html',
                },
                {
                  text: 'Exception Handling',
                  link: '/en/backend/java/exception.html',
                },
                {
                  text: 'Logging',
                  link: '/en/backend/java/logger.html',
                },
                {
                  text: 'Data Caching',
                  link: '/en/backend/java/cache.html',
                },
                {
                  text: 'Data Permissions and Multiple Data Sources',
                  link: '/en/backend/java/datasource.html',
                },
                {
                  text: 'Data Masking',
                  link: '/en/backend/java/sensitive.html',
                },
                {
                  text: 'Upload and Download',
                  link: '/en/backend/java/upload.html',
                },
                {
                  text: 'Code Generation',
                  link: '/en/backend/java/gen.html',
                },
                {
                  text: 'Scheduled Jobs',
                  link: '/en/backend/java/job.html',
                },
                {
                  text: 'API Documentation',
                  link: '/en/backend/java/apidoc.html',
                },
              ],
            },
            {
              text: 'Python (Django + FastAPI)',
              link: '/en/backend/python.html',
            },
            {
              text: 'Node (NestJS)',
              link: '/en/backend/node.html',
            },
            {
              text: 'Go (Gin)',
              link: '/en/backend/go.html',
            },
            {
              text: 'PHP (Laravel)',
              link: '/en/backend/php.html',
            },
            {
              text: 'Rust (Axum)',
              link: '/en/backend/rust.html',
            },
            {
              text: '.NET (ASP.NET Core)',
              link: '/en/backend/dotnet.html',
            },
          ],
        },
        {
          text: 'Overview',
          items: [
            {
              text: 'Core Idea',
              link: '/en/introduction.html#core-idea',
            },
            {
              text: 'Frontend-Backend Fusion',
              link: '/en/introduction.html#fusion',
            },
            {
              text: 'Traditional vs Contract-Driven',
              link: '/en/introduction.html#comparison',
            },
            {
              text: 'Business Domain Mapping',
              link: '/en/introduction.html#domains',
            },
            {
              text: 'Core Directory Structure',
              link: '/en/introduction.html#structure',
            },
          ],
        },
        {
          text: 'Contracts & Multi-Platform',
          items: [
            {
              text: 'Frontend & Backend Docs Map',
              link: '/en/introduction.html#docs-map',
            },
            {
              text: 'Contract Consumption',
              link: '/en/introduction.html#consumption',
            },
            {
              text: 'Multi-Language Backend',
              link: '/en/introduction.html#multilang',
            },
            {
              text: 'Automated AI Testing',
              link: '/en/introduction.html#ai-test',
            },
            {
              text: 'Automated AI Deployment',
              link: '/en/introduction.html#ai-deploy',
            },
            {
              text: 'Legend',
              link: '/en/introduction.html#legend',
            },
          ],
        },
        {
          text: 'Getting Started',
          items: [
            {
              text: 'Requirements',
              link: '/en/getting-started.html#requirements',
            },
            {
              text: 'Repository Overview',
              link: '/en/getting-started.html#repo-overview',
            },
            {
              text: 'Quick Start',
              link: '/en/getting-started.html#quick-start',
            },
            {
              text: 'Frontend Multi-Platform Apps',
              link: '/en/getting-started.html#frontend',
            },
            {
              text: 'Starting Backend Services',
              link: '/en/getting-started.html#backend',
            },
            {
              text: 'Multi-Language Service Stacks',
              link: '/en/getting-started.html#multilang',
            },
            {
              text: 'Common Commands',
              link: '/en/getting-started.html#commands',
            },
            {
              text: 'Notes',
              link: '/en/getting-started.html#notes',
            },
          ],
        },
        {
          text: 'More',
          items: [
            {
              text: 'FAQ',
              link: 'https://github.com/bieyuan-fullstack/docs/issues',
            },
            {
              text: 'Changelog',
              link: 'https://github.com/bieyuan-fullstack/docs',
            },
          ],
        },
      ],
    },
  },
}

export const enSearch: DefaultTheme.AlgoliaSearchOptions['locales'] = {
  en: {
    placeholder: 'Search documentation',
    translations: {
      button: {
        buttonText: 'Search documentation',
        buttonAriaLabel: 'Search documentation',
      },
      modal: {
        searchBox: {
          resetButtonTitle: 'Clear query',
          resetButtonAriaLabel: 'Clear query',
          cancelButtonText: 'Cancel',
          cancelButtonAriaLabel: 'Cancel',
        },
        startScreen: {
          recentSearchesTitle: 'Recent searches',
          noRecentSearchesText: 'No recent searches',
          saveRecentSearchButtonTitle: 'Save to recent searches',
          removeRecentSearchButtonTitle: 'Remove from recent searches',
          favoriteSearchesTitle: 'Favorites',
          removeFavoriteSearchButtonTitle: 'Remove from favorites',
        },
        errorScreen: {
          titleText: 'Unable to fetch results',
          helpText: 'You might need to check your network connection',
        },
        footer: {
          selectText: 'Select',
          navigateText: 'Navigate',
          closeText: 'Close',
          searchByText: 'Search by',
        },
        noResultsScreen: {
          noResultsText: 'No results for',
          suggestedQueryText: 'Try searching for',
          reportMissingResultsText: 'Believe this query should return results?',
          reportMissingResultsLinkText: 'Let us know',
        },
      },
    },
  },
}
