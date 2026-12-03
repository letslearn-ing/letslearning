import { createElement, StrictMode } from "react";
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router";
import App from "./App";
import { prepareContent } from "./content/loaders";
import type { ArticlesData, SiteConfig, VideosData } from "./content/types";

/**
 * 构建时用（scripts/postbuild.mjs）：在 Node 里把一页画成 HTML，写进 dist 里那一页的静态文件。
 * 打开网页时先看到的就是它，浏览器读好内容后接管（src/main.tsx 的 hydrateRoot），不重画。
 * 这样不运行 JavaScript 的爬虫（多数 AI 爬虫、可能还有百度）也读得到正文，不只是标题和简介。
 * 要等懒加载的页面代码都到了再出结果，所以用 prerender（会等 Suspense），不用 renderToString。
 */
export async function renderPage(
  url: string,
  raw: { videosData: VideosData; articlesData: ArticlesData; site: SiteConfig }
): Promise<string> {
  const content = prepareContent(raw.videosData, raw.articlesData, raw.site);
  const { prelude } = await prerender(
    createElement(StrictMode, null, createElement(StaticRouter, { location: url }, createElement(App, { initialContent: content }))),
    // 大于这个字节数的一块，React 会先放“正在加载…”、正文藏起来再用脚本换上去（为了边下边显示）。
    // 这里整页一次写好，正文要直接放在该放的位置，不运行脚本也看得到，所以调到足够大，不让它拆
    { progressiveChunkSize: 1e9 }
  );
  return new Response(prelude).text();
}
