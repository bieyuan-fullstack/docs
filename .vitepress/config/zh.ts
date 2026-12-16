import type { DefaultTheme, LocaleSpecificConfig } from 'vitepress'

export const META_URL = ''
export const META_TITLE = '莂源 前端框架'
export const META_DESCRIPTION = '值得你喜欢的 莂源 前端框架'
// TODO: translation of this
// 'Intuitive, type safe, light and flexible Store for Vue'

export const zhConfig: LocaleSpecificConfig<DefaultTheme.Config> = {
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
      text: '对本页提出修改建议',
    },

    outline: {
      label: '本页内容',
    },

    docFooter: {
      prev: '上一页',
      next: '下一页',
    },

    nav: [
      {
        text: '介绍',
        link: '/introduction.html',
        activeMatch: '^/introduction.html',
      },
      // { text: '快速开始', link: '/getting-started.html', activeMatch: '^/getting-started.html' },
      // { text: '参考文档', link: '/core-concepts/', activeMatch: '^/core-concepts/' },
      // { text: '手册', link: '/cookbook/', activeMatch: '^/cookbook/' },
      {
        text: '相关链接',
        items: [
          {
            text: '问题解答',
            link: 'https://github.com/bieyuan-fullstack/docs/issues',
          },
          {
            text: '更新日志',
            link: 'https://github.com/bieyuan-fullstack/docs',
          },
        ],
      },
    ],
    sidebar: {
      '/api/': [
        {
          text: 'packages',
          items: [
            { text: 'pinia', link: '/api/modules/pinia.html' },
            { text: '@pinia/nuxt', link: '/api/modules/pinia_nuxt.html' },
            {
              text: '@pinia/testing',
              link: '/api/modules/pinia_testing.html',
            },
          ],
        },
      ],
      '/': [
        {
          text: '介绍',
          items: [
            {
              text: '莂源 是什么？',
              link: '/introduction.html',
            },
            {
              text: '开始',
              link: '/getting-started.html',
            },
          ],
        },
        // {
        //   text: '组件文档',
        //   items: [
        //     { text: 'witPlayer<br>AI视频播放器', link: '/core-concepts/' },
        //   ],
        // },
        // {
        //   text: '手册',
        //   collapsed: false,
        //   items: [
        //     {
        //       text: '目录',
        //       link: '/cookbook/',
        //     },
        //     {
        //       text: '从 Vuex ≤4 迁移',
        //       link: '/cookbook/migration-vuex.html',
        //     },
        //     {
        //       text: '热更新',
        //       link: '/cookbook/hot-module-replacement.html',
        //     },
        //     {
        //       text: '测试',
        //       link: '/cookbook/testing.html',
        //     },
        //     {
        //       text: '不使用 setup() 的用法',
        //       link: '/cookbook/options-api.html',
        //     },
        //     {
        //       text: '组合式 Stores',
        //       link: '/cookbook/composing-stores.html',
        //     },
        //     {
        //       text: '从 v0/v1 迁移至 v2',
        //       link: '/cookbook/migration-v1-v2.html',
        //     },
        //     {
        //       text: '处理组合式函数',
        //       link: '/cookbook/composables.html',
        //     },
        //   ],
        // },
      ],
    },
  },
}

export const zhSearch: DefaultTheme.AlgoliaSearchOptions['locales'] = {
  zh: {
    placeholder: '搜索文档',
    translations: {
      button: {
        buttonText: '搜索文档',
        buttonAriaLabel: '搜索文档',
      },
      modal: {
        searchBox: {
          resetButtonTitle: '清除查询条件',
          resetButtonAriaLabel: '清除查询条件',
          cancelButtonText: '取消',
          cancelButtonAriaLabel: '取消',
        },
        startScreen: {
          recentSearchesTitle: '搜索历史',
          noRecentSearchesText: '没有搜索历史',
          saveRecentSearchButtonTitle: '保存至搜索历史',
          removeRecentSearchButtonTitle: '从搜索历史中移除',
          favoriteSearchesTitle: '收藏',
          removeFavoriteSearchButtonTitle: '从收藏中移除',
        },
        errorScreen: {
          titleText: '无法获取结果',
          helpText: '你可能需要检查你的网络连接',
        },
        footer: {
          selectText: '选择',
          navigateText: '切换',
          closeText: '关闭',
          searchByText: '搜索供应商',
        },
        noResultsScreen: {
          noResultsText: '无法找到相关结果',
          suggestedQueryText: '你可以尝试查询',
          reportMissingResultsText: '你认为该查询应该有结果？',
          reportMissingResultsLinkText: '点击反馈',
        },
      },
    },
  },
}
