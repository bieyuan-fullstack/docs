import { defineConfig, HeadConfig } from "vitepress";

export const META_IMAGE = "";
export const isProduction =
  process.env.NETLIFY && process.env.CONTEXT === "production";

if (process.env.NETLIFY) {
  console.log("Netlify build", process.env.CONTEXT);
}

const productionHead: HeadConfig[] = [];

const rControl = /[\u0000-\u001f]/g;
const rSpecial = /[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g;
const rCombining = /[\u0300-\u036F]/g;

/**
 * Default slugification function
 */
export const slugify = (str: string): string =>
  str
    .normalize("NFKD")
    // Remove accents
    .replace(rCombining, "")
    // Remove control characters
    .replace(rControl, "")
    // Replace special characters
    .replace(rSpecial, "-")
    // ensure it doesn't start with a number
    .replace(/^(\d)/, "_$1");

export const sharedConfig = defineConfig({
  // base: "./",
  outDir: "dist",
  vite: {
    server: {
      proxy: {
        "/bieyuan-reactnative-h5": {
          target: "http://demo.bieyuan.cc",
          changeOrigin: true,
        },
        "/bieyuan-flutter-h5": {
          target: "http://demo.bieyuan.cc",
          changeOrigin: true,
        },
        "/bieyuan-uniapp-h5": {
          target: "http://demo.bieyuan.cc",
          changeOrigin: true,
        },
        "/bieyuan-uniappx-h5": {
          target: "http://demo.bieyuan.cc",
          changeOrigin: true,
        },
        "/bieyuan-kmp-h5": {
          target: "http://demo.bieyuan.cc",
          changeOrigin: true,
        },
        "/bieyuan-electron-h5": {
          target: "http://demo.bieyuan.cc",
          changeOrigin: true,
        },
        "/bieyuan-nwjs-h5": {
          target: "http://demo.bieyuan.cc",
          changeOrigin: true,
        },
        "/bieyuan-tauri-h5": {
          target: "http://demo.bieyuan.cc",
          changeOrigin: true,
        },
        "/prod-api": {
          target: "http://demo.bieyuan.cc",
          changeOrigin: true,
        },
      },
    },
  },
  title: "莂源",
  appearance: "dark",

  markdown: {
    theme: {
      dark: "dracula-soft",
      light: "vitesse-light",
    },

    attrs: {
      leftDelimiter: "%{",
      rightDelimiter: "}%",
    },

    anchor: {
      slugify,
    },
  },

  head: [
    ["link", { rel: "shortcut icon", href: "/favicon.ico" }],

    [
      "meta",
      { name: "wwads-cn-verify", content: "5878a7ab84fb43402106c575658472fa" },
    ],

    [
      "meta",
      {
        property: "og:type",
        content: "website",
      },
    ],

    [
      "meta",
      {
        property: "twitter:card",
        content: "summary_large_image",
      },
    ],
    [
      "meta",
      {
        property: "twitter:image",
        content: META_IMAGE,
      },
    ],

    // 51统计
    [
      "script",
      {},
      `
      !function(p){"use strict";!function(t){var s=window,e=document,i=p,c="".concat("https:"===e.location.protocol?"https://":"http://","sdk.51.la/js-sdk-pro.min.js"),n=e.createElement("script"),r=e.getElementsByTagName("script")[0];n.type="text/javascript",n.setAttribute("charset","UTF-8"),n.async=!0,n.src=c,n.id="LA_COLLECT",i.d=n;var o=function(){s.LA.ids.push(i)};s.LA?s.LA.ids&&o():(s.LA=p,s.LA.ids=[],o()),r.parentNode.insertBefore(n,r)}()}({id:"3OJP1VqIt9Kt7AgH",ck:"3OJP1VqIt9Kt7AgH"});
      `,
    ],

    ...(isProduction ? productionHead : []),
  ],

  themeConfig: {
    logo: "/logo.svg",
    outline: [2, 3],

    socialLinks: [
      // { icon: 'x', link: 'https://twitter.com/posva' },
      {
        icon: "github",
        link: "https://github.com/bieyuan-fullstack/docs",
      },
      // {
      //   icon: 'discord',
      //   link: 'https://chat.vuejs.org',
      // },
    ],

    footer: {
      copyright: "Copyright © 2024 莂源 All Rights Reserved",
    },

    editLink: {
      pattern: "https://github.com/bieyuan-fullstack/docs",
      text: "Suggest changes",
    },

    search: {
      provider: "local",
      options: {
        translations: {
          button: { buttonText: "搜索文档", buttonAriaLabel: "搜索文档" },
          modal: {
            displayDetails: "显示详情",
            resetButtonTitle: "清空查询",
            backButtonTitle: "关闭搜索",
            noResultsText: "未找到结果：",
            footer: {
              selectText: "选择",
              selectKeyAriaLabel: "回车",
              navigateText: "切换",
              navigateUpKeyAriaLabel: "上箭头",
              navigateDownKeyAriaLabel: "下箭头",
              closeText: "关闭",
              closeKeyAriaLabel: "Esc",
            },
          },
        },
        miniSearch: {
          options: {
            // 中文无空格分词，用 Intl.Segmenter 按词切分
            tokenize: (text: string) => {
              const Segmenter = (Intl as any).Segmenter;
              if (!Segmenter) return text.split(/[\s\p{P}]+/u);
              return Array.from(
                new Segmenter("zh", { granularity: "word" }).segment(text),
                (item: any) => item.segment
              );
            },
          },
        },
      },
    },
  },
});
