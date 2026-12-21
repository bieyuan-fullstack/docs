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
            },
            {
              text: 'Electron Desktop',
              link: '/en/frontend/desktop.html',
            },
            {
              text: 'React Native Mobile',
              link: '/en/frontend/react-native.html',
            },
            {
              text: 'Flutter',
              link: '/en/frontend/flutter.html',
            },
            {
              text: 'UniApp',
              link: '/en/frontend/uniapp.html',
            },
            {
              text: 'Kotlin Multiplatform',
              link: '/en/frontend/kmp.html',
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
              text: 'Java (Spring Cloud)',
              link: '/en/backend/java.html',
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
