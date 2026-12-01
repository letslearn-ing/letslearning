import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

function createPageHtml(template, { title, description, pathname, type = "website", noIndex = false, jsonLd, fallback }) {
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
    html = html.replace("</head>", `    <script type="application/ld+json">${serialized}</script>\n  </head>`);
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

  const homeDescription =
    "LetsLearning —— 把复杂，讲清楚。编程知识、原理科普与实用工具，从 0 开始，一步一步。";
  const home = createPageHtml(template, {
    title: "LetsLearning · 把复杂，讲清楚",
    description: homeDescription,
    pathname: "/",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: homeDescription,
    },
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
      fallback: { title: "视频", description: videosDescription, href: "/" },
    })
  );

  // Skill 还在准备（作者 2026-12）：先放占位页，不让搜索引擎收录，也不进 sitemap；有内容后去掉 noIndex 并加进 sitemap
  await writeRoute(
    "/skill/",
    createPageHtml(template, {
      title: "Skill",
      description: "LetsLearning 的 Skill，准备中。",
      pathname: "/skill/",
      noIndex: true,
      fallback: { title: "Skill", description: "准备中", href: "/" },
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

  console.log(`已生成 ${3 + (hasArticles ? articlesData.articles.length + 1 : 0)} 个可直达页面、404、robots.txt 与 sitemap.xml`);
}

await main();
