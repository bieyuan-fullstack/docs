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
      {
        text: '前端',
        link: '/frontend/index.html',
        activeMatch: '^/frontend/',
      },
      {
        text: '后端',
        link: '/backend/index.html',
        activeMatch: '^/backend/',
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
        {
          text: '前端',
          items: [
            {
              text: '前端总览',
              link: '/frontend/index.html',
            },
            {
              text: 'Vue3 管理端',
              link: '/frontend/admin.html',
              collapsed: true,
              items: [
                {
                  text: '组件级别',
                  link: '/frontend/admin/index.html',
                },
                {
                  text: '布局骨架组件',
                  link: '/frontend/admin/layout.html',
                },
                {
                  text: '数据展示组件',
                  link: '/frontend/admin/data.html',
                },
                {
                  text: '搜索与表单组件',
                  link: '/frontend/admin/form.html',
                },
                {
                  text: '弹层与反馈组件',
                  link: '/frontend/admin/overlay.html',
                },
                {
                  text: '工具与增强组件',
                  link: '/frontend/admin/utils.html',
                },
                {
                  text: '应用本地公共组件',
                  link: '/frontend/admin/local.html',
                },
                {
                  text: 'ByPlayer 播放器',
                  link: '/frontend/admin/byplayer.html',
                },
                {
                  text: '公共方法',
                  link: '/frontend/admin/methods.html',
                },
                {
                  text: '弹层使用',
                  link: '/frontend/admin/overlay-usage.html',
                },
                {
                  text: '权限使用',
                  link: '/frontend/admin/permission.html',
                },
                {
                  text: '字典使用',
                  link: '/frontend/admin/dict.html',
                },
                {
                  text: '参数使用',
                  link: '/frontend/admin/config.html',
                },
                {
                  text: '图标使用',
                  link: '/frontend/admin/icon.html',
                },
                {
                  text: '表单校验',
                  link: '/frontend/admin/validate.html',
                },
                {
                  text: '页面范式',
                  link: '/frontend/admin/patterns.html',
                },
              ],
            },
            {
              text: 'Electron 桌面端',
              link: '/frontend/desktop.html',
            },
            {
              text: 'React Native 移动端',
              link: '/frontend/react-native.html',
            },
            {
              text: 'Flutter 端',
              link: '/frontend/flutter.html',
            },
            {
              text: 'UniApp 跨端',
              link: '/frontend/uniapp.html',
            },
            {
              text: 'KMP 端',
              link: '/frontend/kmp.html',
            },
          ],
        },
        {
          text: '后端',
          items: [
            {
              text: '后端总览',
              link: '/backend/index.html',
            },
            {
              text: 'Java（Spring Cloud）',
              link: '/backend/java.html',
              collapsed: true,
              items: [
                {
                  text: '后端开发手册',
                  link: '/backend/java/index.html',
                },
                {
                  text: '分页实现',
                  link: '/backend/java/pagination.html',
                },
                {
                  text: '导入导出',
                  link: '/backend/java/excel.html',
                },
                {
                  text: '权限控制',
                  link: '/backend/java/permission.html',
                },
                {
                  text: '认证与登录',
                  link: '/backend/java/auth.html',
                },
                {
                  text: '异常处理',
                  link: '/backend/java/exception.html',
                },
                {
                  text: '日志管理',
                  link: '/backend/java/logger.html',
                },
                {
                  text: '数据缓存',
                  link: '/backend/java/cache.html',
                },
                {
                  text: '数据权限与多数据源',
                  link: '/backend/java/datasource.html',
                },
                {
                  text: '数据脱敏',
                  link: '/backend/java/sensitive.html',
                },
                {
                  text: '上传下载',
                  link: '/backend/java/upload.html',
                },
                {
                  text: '代码生成',
                  link: '/backend/java/gen.html',
                },
                {
                  text: '定时任务',
                  link: '/backend/java/job.html',
                },
                {
                  text: '系统接口',
                  link: '/backend/java/apidoc.html',
                },
              ],
            },
            {
              text: 'Python（Django + FastAPI）',
              link: '/backend/python.html',
            },
            {
              text: 'Node（NestJS）',
              link: '/backend/node.html',
            },
            {
              text: 'Go（Gin）',
              link: '/backend/go.html',
            },
            {
              text: 'PHP（Laravel）',
              link: '/backend/php.html',
            },
            {
              text: 'Rust（Axum）',
              link: '/backend/rust.html',
            },
            {
              text: '.NET（ASP.NET Core）',
              link: '/backend/dotnet.html',
            },
          ],
        },
        {
          text: '快速了解',
          items: [
            {
              text: '核心理念',
              link: '/introduction.html#core-idea',
            },
            {
              text: '前后端融合',
              link: '/introduction.html#fusion',
            },
            {
              text: '传统开发 vs 契约驱动',
              link: '/introduction.html#comparison',
            },
            {
              text: '业务域映射',
              link: '/introduction.html#domains',
            },
            {
              text: '核心目录结构',
              link: '/introduction.html#structure',
            },
          ],
        },
        {
          text: '契约与多端',
          items: [
            {
              text: '前端与后端文档导航',
              link: '/introduction.html#docs-map',
            },
            {
              text: '各端契约消费方式',
              link: '/introduction.html#consumption',
            },
            {
              text: '后端多语言开发功能',
              link: '/introduction.html#multilang',
            },
            {
              text: '自动化 AI 测试',
              link: '/introduction.html#ai-test',
            },
            {
              text: '自动化 AI 部署',
              link: '/introduction.html#ai-deploy',
            },
            {
              text: '图例说明',
              link: '/introduction.html#legend',
            },
          ],
        },
        {
          text: '开始使用',
          items: [
            {
              text: '环境要求',
              link: '/getting-started.html#requirements',
            },
            {
              text: '仓库结构速览',
              link: '/getting-started.html#repo-overview',
            },
            {
              text: '快速开始',
              link: '/getting-started.html#quick-start',
            },
            {
              text: '前端多端应用',
              link: '/getting-started.html#frontend',
            },
            {
              text: '启动后端服务',
              link: '/getting-started.html#backend',
            },
            {
              text: '多语言服务栈',
              link: '/getting-started.html#multilang',
            },
            {
              text: '常用命令',
              link: '/getting-started.html#commands',
            },
            {
              text: '注意事项',
              link: '/getting-started.html#notes',
            },
          ],
        },
        {
          text: '其它',
          items: [
            {
              text: '常见问题',
              link: 'https://github.com/bieyuan-fullstack/docs/issues',
            },
            {
              text: '更新日志',
              link: 'https://github.com/bieyuan-fullstack/docs',
            },
          ],
        },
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
