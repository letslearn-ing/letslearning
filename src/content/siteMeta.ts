/**
 * 首页的标题、简介和结构化数据。首页（src/pages/Home.tsx）和构建时写进 HTML（scripts/postbuild.mjs，经 src/entry-server.ts）都用这一个。
 * 2026-12-04 作者要首页加上“C++ 算法课、AI 原理课”这些会被搜的词，但不在页面上显示：
 * 页面里藏字是 Google 明说的垃圾手法，所以只写在标题和简介里（浏览器标签和搜索结果里看得到，页面正文里没有）。
 */
const SITE_URL = "https://letslearn.ing";
const BILIBILI_SPACE = "https://space.bilibili.com/25488437";
const GITHUB = "https://github.com/letslearn-ing";

const description =
  "把复杂，讲清楚。B 站知识区 UP 主 LetsLearning 的网站：从0开始的 C++ 算法课、从0开始的 AI 原理课，原创动画，从 0 讲起，一步一步。站内直接看全部视频。";

export const homeMeta = {
  title: "LetsLearning · 从0开始的 C++ 算法课、AI 原理课",
  description,
  path: "/",
  jsonLd: {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "LetsLearning",
        url: `${SITE_URL}/`,
        description,
        inLanguage: "zh-CN",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        // LetsLearning 是谁：B 站空间和 GitHub 是同一个作者
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "LetsLearning",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/favicon-192.png`,
        sameAs: [BILIBILI_SPACE, GITHUB],
      },
    ],
  },
};
