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
        // {
        //   text: 'Components',
        //   items: [
        //     { text: 'witPlayer<br>AI Video Player', link: '/en/core-concepts/' },
        //   ],
        // },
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
