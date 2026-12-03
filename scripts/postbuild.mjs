import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const SITE_URL = "https://letslearn.ing";
const SITE_NAME = "LetsLearning";
const IMAGE_URL = `${SITE_URL}/og-image.png`;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeXml(value) {
  return escapeHtml(value).replaceAll("'", "&apos;");
}

function replaceMeta(html, attribute, key, value) {
  const expression = new RegExp(`<meta\\s+${attribute}="${key}"\\s+content="[^"]*"\\s*/?>`);
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`;
  if (expression.test(html)) return html.replace(expression, tag);
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function createPageHtml(template, { title, description, pathname, type = "website", noIndex = false, jsonLd, fallback, body }) {
  const pageTitle = title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`;
  const url = new URL(pathname, SITE_URL).href;
  let html = template.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(pageTitle)}</title>`);

  html = replaceMeta(html, "name", "description", description);
  html = replaceMeta(html, "name", "robots", noIndex ? "noindex,nofollow" : "index,follow");
  html = replaceMeta(html, "property", "og:type", type);
  html = replaceMeta(html, "property", "og:title", pageTitle);
  html = replaceMeta(html, "property", "og:description", description);
  html = replaceMeta(html, "property", "og:url", url);
  html = replaceMeta(html, "property", "og:image", IMAGE_URL);
  html = replaceMeta(html, "name", "twitter:title", pageTitle);
  html = replaceMeta(html, "name", "twitter:description", description);
  html = replaceMeta(html, "name", "twitter:image", IMAGE_URL);
  html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeHtml(url)}" />`);

  if (jsonLd) {
    const serialized = JSON.stringify(jsonLd).replaceAll("<", "\\u003c");
    // 页面自己也带结构化数据的（首页、Skill 页），浏览器接管后 src/components/letslearning/Seo.tsx 按这个 id 把这份换掉，不会有两份
    html = html.replace("</head>", `    <script type="application/ld+json" id="ll-static-jsonld">${serialized}</script>\n  </head>`);
  }

  // 预渲染的正文（src/entry-server.ts 画的）：打开就看得到，不运行 JavaScript 的爬虫也读得到；有了它就不用 noscript 的简介了
  if (body) {
    if (!html.includes('<div id="root"></div>')) throw new Error("模板里找不到 <div id=\"root\"></div>");
    // data-prerendered：这是哪一页画的，src/main.tsx 核对地址对得上才接管
    return html.replace('<div id="root"></div>', () => `<div id="root" data-prerendered="${escapeHtml(pathname)}">${body}</div>`);
  }

  if (fallback) {
    const noscript = `<noscript><main style="max-width:760px;margin:80px auto;padding:24px;font-family:system-ui,sans-serif"><h1>${escapeHtml(
      fallback.title
    )}</h1><p>${escapeHtml(fallback.description)}</p><p><a href="${escapeHtml(fallback.href)}">返回 LetsLearning</a></p></main></noscript>`;
    html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    ${noscript}`);
  }

  return html;
}

async function writeRoute(pathname, html) {
  const routeDir = path.join(DIST, pathname.replace(/^\/+|\/+$/g, ""));
  await mkdir(routeDir, { recursive: true });
  await writeFile(path.join(routeDir, "index.html"), html, "utf8");
}

async function main() {
  const template = await readFile(path.join(DIST, "index.html"), "utf8");
  const articlesData = JSON.parse(
    await readFile(path.join(ROOT, "public/content/articles/index.json"), "utf8")
  );
  const videosData = JSON.parse(await readFile(path.join(ROOT, "public/content/videos.json"), "utf8"));
  const site = JSON.parse(await readFile(path.join(ROOT, "public/content/site.json"), "utf8"));
  // 预渲染：package.json 的 build 先用 vite build --ssr 把 src/entry-server.ts 打包到 dist-ssr/（不发布），这里用它把每页画成 HTML
  const { renderPage, homeMeta, videoMetaFor, introBvids } = await import(
    pathToFileURL(path.join(ROOT, "dist-ssr/entry-server.js")).href
  );
  const render = (pathname) => renderPage(pathname, { videosData, articlesData, site });

  // 首页的标题、简介、结构化数据和页面里用的是同一份（src/content/siteMeta.ts）
  const home = createPageHtml(template, {
    title: homeMeta.title,
    description: homeMeta.description,
    pathname: "/",
    body: await render("/"),
    jsonLd: homeMeta.jsonLd,
  });
  await writeFile(path.join(DIST, "index.html"), home, "utf8");

  const visibleVideos = videosData.videos.filter((video) => !video.hidden);
  const seriesNames = videosData.series
    .filter((series) => visibleVideos.some((video) => video.series === series.id))
    .map((series) => series.name);
  const videosDescription = `LetsLearning 的全部视频：${seriesNames.join("、")}，点一期在站内播放。`;
  await writeRoute(
    "/videos/",
    createPageHtml(template, {
      title: "视频",
      description: videosDescription,
      pathname: "/videos/",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: `视频 · ${SITE_NAME}`,
        url: `${SITE_URL}/videos/`,
        description: videosDescription,
      },
      body: await render("/videos/"),
    })
  );

  // 每一期自己的页面（2026-12-04）：/videos/BV号/，介绍在 src/content/video-intros.md；标题、简介、结构化数据和页面里用的是同一个函数
  for (const video of visibleVideos) {
    const pathname = `/videos/${video.bvid}/`;
    const meta = videoMetaFor(video.bvid, { videosData, articlesData, site });
    await writeRoute(
      pathname,
      createPageHtml(template, {
        title: meta.title,
        description: meta.description,
        pathname,
        jsonLd: meta.jsonLd,
        body: await render(pathname),
      })
    );
  }
  const written = new Set(introBvids());
  const missing = visibleVideos.filter((video) => !written.has(video.bvid));
  if (missing.length) {
    console.warn(`这几期还没写介绍（src/content/video-intros.md）：${missing.map((video) => `${video.episode} ${video.title}`).join("、")}`);
  }

  // Skill：slow-mo-algo 的介绍页（2026-12-02）。标题和简介和 src/pages/SkillPage.tsx 里的一样，改的话两边一起改
  const skillSource = await readFile(path.join(ROOT, "src/content/skill.ts"), "utf8");
  const skillVersion = skillSource.match(/VERSION = "([\d.]+)"/)?.[1];
  if (!skillVersion) throw new Error("src/content/skill.ts 里找不到 VERSION");
  const skillDescription =
    "slow-mo-algo 是一个免费的 Agent Skill：把一道算法题交给 AI 编程助手，做出按空格一步一步演示的讲解网页，代码跑过验证。MIT 许可。";
  await writeRoute(
    "/skill/",
    createPageHtml(template, {
      title: "slow-mo-algo：按一下，演一步",
      description: skillDescription,
      pathname: "/skill/",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "slow-mo-algo",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "macOS, Windows, Linux",
        softwareVersion: skillVersion,
        license: "https://opensource.org/licenses/MIT",
        downloadUrl: `https://github.com/letslearn-ing/slow-mo-algo/releases/download/v${skillVersion}/slow-mo-algo-v${skillVersion}.zip`,
        url: `${SITE_URL}/skill/`,
        description: skillDescription,
        offers: { "@type": "Offer", price: "0", priceCurrency: "CNY" },
        author: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
      },
      body: await render("/skill/"),
    })
  );

  // 文章：没有文章时（作者 2026-12 在整理）不生成文章页，也不进 sitemap
  const hasArticles = articlesData.articles.length > 0;
  const articlesDescription = "LetsLearning 与视频配套的文字教程。";
  if (hasArticles) await writeRoute(
    "/articles/",
    createPageHtml(template, {
      title: "文章",
      description: articlesDescription,
      pathname: "/articles/",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: `文章 · ${SITE_NAME}`,
        url: `${SITE_URL}/articles/`,
        description: articlesDescription,
      },
      fallback: { title: "文章", description: articlesDescription, href: "/" },
    })
  );

  for (const article of articlesData.articles) {
    const pathname = `/articles/${article.slug}/`;
    const url = `${SITE_URL}${pathname}`;
    const html = createPageHtml(template, {
      title: article.title,
      description: article.excerpt,
      pathname,
      type: "article",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: article.title,
        description: article.excerpt,
        articleSection: article.category,
        inLanguage: "zh-CN",
        timeRequired: `PT${article.minutes}M`,
        mainEntityOfPage: url,
        url,
        image: IMAGE_URL,
        publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
      },
      fallback: { title: article.title, description: article.excerpt, href: "/articles/" },
    });
    await writeRoute(pathname, html);
  }

  const notFound = createPageHtml(template, {
    title: "页面不存在",
    description: "你访问的 LetsLearning 页面不存在或已经移动。",
    pathname: "/404",
    noIndex: true,
    fallback: { title: "页面不存在", description: "该地址不存在或已经移动。", href: "/" },
  });
  await writeFile(path.join(DIST, "404.html"), notFound, "utf8");

  const urls = [
    "/",
    "/videos/",
    ...visibleVideos.map((video) => `/videos/${video.bvid}/`),
    "/skill/",
    ...(hasArticles ? ["/articles/", ...articlesData.articles.map((article) => `/articles/${article.slug}/`)] : []),
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((pathname) => `  <url><loc>${escapeXml(`${SITE_URL}${pathname}`)}</loc></url>`)
    .join("\n")}\n</urlset>\n`;
  await writeFile(path.join(DIST, "sitemap.xml"), sitemap, "utf8");
  await writeFile(
    path.join(DIST, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
    "utf8"
  );
  await writeFile(path.join(DIST, ".nojekyll"), "", "utf8");

  console.log(
    `已生成 ${3 + visibleVideos.length + (hasArticles ? articlesData.articles.length + 1 : 0)} 个可直达页面（首页、视频页、${visibleVideos.length} 期视频各自的页面、Skill 页预渲染了正文）、404、robots.txt 与 sitemap.xml`
  );
}

await main();
