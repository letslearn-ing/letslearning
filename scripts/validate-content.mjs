import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function headingSlug(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function duplicates(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].filter(([, count]) => count > 1).map(([value]) => value);
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

export async function validateContent(root = PROJECT_ROOT) {
  const publicDir = path.join(root, "public");
  const articleDir = path.join(publicDir, "content/articles");
  const errors = [];
  const warnings = [];

  let videosData;
  let articlesData;
  let site;
  try {
    [videosData, articlesData, site] = await Promise.all([
      readFile(path.join(publicDir, "content/videos.json"), "utf8").then(JSON.parse),
      readFile(path.join(articleDir, "index.json"), "utf8").then(JSON.parse),
      readFile(path.join(publicDir, "content/site.json"), "utf8").then(JSON.parse),
    ]);
  } catch (error) {
    return { errors: [`内容 JSON 无法读取或解析：${error.message}`], warnings, stats: {} };
  }

  if (!Array.isArray(videosData.series) || !Array.isArray(videosData.videos)) {
    errors.push("videos.json 必须包含 series 和 videos 数组");
  }
  if (!Array.isArray(articlesData.categories) || !Array.isArray(articlesData.articles)) {
    errors.push("articles/index.json 必须包含 categories 和 articles 数组");
  }
  if (errors.length) return { errors, warnings, stats: {} };

  const seriesIds = videosData.series.map((series) => series.id);
  const bvids = videosData.videos.map((video) => video.bvid);
  const slugs = articlesData.articles.map((article) => article.slug);
  const files = articlesData.articles.map((article) => article.file);

  for (const [label, values] of [
    ["系列 ID", seriesIds],
    ["视频 BVID", bvids],
    ["文章 slug", slugs],
    ["文章文件名", files],
  ]) {
    const repeated = duplicates(values);
    if (repeated.length) errors.push(`${label} 重复：${repeated.join("、")}`);
  }

  const seriesSet = new Set(seriesIds);
  const visibleBvids = new Set();
  for (const video of videosData.videos) {
    const required = ["bvid", "series", "episode", "title", "subtitle", "duration", "cover", "fullTitle"];
    for (const key of required) {
      if (typeof video[key] !== "string") errors.push(`视频 ${video.bvid ?? "未知"} 的 ${key} 必须是字符串`);
    }
    if (!video.hidden) visibleBvids.add(video.bvid);
    if (!video.hidden && !seriesSet.has(video.series)) {
      errors.push(`视频 ${video.bvid} 使用了不存在的系列 ${video.series}`);
    }
    if (!Number.isFinite(video.views) || video.views < 0 || !Number.isFinite(video.likes) || video.likes < 0) {
      errors.push(`视频 ${video.bvid} 的播放量或点赞数无效`);
    }
    if (typeof video.duration === "string" && !/^\d{2,}:\d{2}$/.test(video.duration)) {
      errors.push(`视频 ${video.bvid} 的时长格式应为 mm:ss`);
    }
    // 发布时间可以没有（手动加的视频），有的话要是同步脚本写的格式
    if (video.pubdate !== undefined && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+08:00$/.test(video.pubdate)) {
      errors.push(`视频 ${video.bvid} 的发布时间格式应为 2026-11-30T10:30:00+08:00`);
    }
    if (typeof video.cover === "string") {
      const cover = path.resolve(publicDir, video.cover);
      if (!cover.startsWith(path.resolve(publicDir) + path.sep) || !(await exists(cover))) {
        errors.push(`视频 ${video.bvid} 的封面不存在或路径不安全：${video.cover}`);
      }
      const smallCover = path.join(publicDir, "covers-small", `${video.bvid}.jpg`);
      if (!(await exists(smallCover))) errors.push(`视频 ${video.bvid} 缺少 640px 小封面：covers-small/${video.bvid}.jpg`);
    }
  }
  if (visibleBvids.size === 0) errors.push("至少需要保留一个未隐藏的视频");

  for (const bvid of videosData.featured ?? []) {
    if (!visibleBvids.has(bvid)) errors.push(`精选视频不存在或已隐藏：${bvid}`);
  }

  const categorySet = new Set(articlesData.categories);
  const slugSet = new Set(slugs);
  const referencedAssets = new Set();
  let imageCount = 0;
  let emptyAltCount = 0;

  for (const category of articlesData.categories) {
    const orders = articlesData.articles
      .filter((article) => article.category === category)
      .map((article) => article.order);
    const repeated = duplicates(orders);
    if (repeated.length) errors.push(`分类「${category}」存在重复 order：${repeated.join("、")}`);
  }

  for (const article of articlesData.articles) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug ?? "")) {
      errors.push(`文章 slug 只能使用小写字母、数字和连字符：${article.slug}`);
    }
    if (!categorySet.has(article.category)) errors.push(`文章 ${article.slug} 的分类不存在：${article.category}`);
    if (!Number.isInteger(article.order) || article.order < 0) errors.push(`文章 ${article.slug} 的 order 必须是非负整数`);
    if (!Number.isFinite(article.minutes) || article.minutes <= 0) errors.push(`文章 ${article.slug} 的 minutes 必须大于 0`);
    if (!article.title || !article.excerpt) errors.push(`文章 ${article.slug} 缺少标题或摘要`);
    if (path.basename(article.file ?? "") !== article.file) errors.push(`文章 ${article.slug} 的 file 只能是文件名`);

    const markdownFile = path.join(articleDir, article.file);
    if (!(await exists(markdownFile))) {
      errors.push(`文章正文不存在：${article.file}`);
      continue;
    }

    const markdown = await readFile(markdownFile, "utf8");
    if (markdown.includes("�")) errors.push(`文章 ${article.file} 存在损坏字符`);
    if (/待更新\.{0,3}\s*$/u.test(markdown)) warnings.push(`文章 ${article.file} 仍以“待更新”结尾`);

    const headingIds = new Set();
    for (const match of markdown.matchAll(/^#{1,6}\s+(.+)$/gm)) {
      const base = headingSlug(match[1]);
      let slug = base;
      let suffix = 1;
      while (headingIds.has(slug)) slug = `${base}-${suffix++}`;
      headingIds.add(slug);
    }

    for (const match of markdown.matchAll(/!\[([^\]]*)\]\((?:<([^>]+)>|([^\s)]+))/g)) {
      imageCount += 1;
      const alt = match[1].trim();
      const url = match[2] ?? match[3];
      if (!alt) emptyAltCount += 1;
      if (/^(?:https?:|data:)/.test(url)) continue;
      const normalized = decodeURIComponent(url).replace(/^\/+/, "");
      const asset = path.resolve(publicDir, normalized);
      referencedAssets.add(normalized);
      if (!asset.startsWith(path.resolve(publicDir) + path.sep) || !(await exists(asset))) {
        errors.push(`文章 ${article.file} 引用了不存在或不安全的图片：${url}`);
      }
    }

    for (const match of markdown.matchAll(/(?<!!)\[[^\]]*\]\((?:<([^>]+)>|([^\s)]+))/g)) {
      const url = match[1] ?? match[2];
      if (url.startsWith("#") && !headingIds.has(decodeURIComponent(url.slice(1)))) {
        errors.push(`文章 ${article.file} 的页内锚点不存在：${url}`);
      } else if (url.startsWith("/articles/")) {
        const target = url.replace(/^\/articles\//, "").replace(/\/$/, "");
        if (!slugSet.has(target)) errors.push(`文章 ${article.file} 链接到了不存在的文章：${url}`);
      } else if (/^\.\.?\//.test(url)) {
        errors.push(`文章 ${article.file} 使用了不稳定的相对链接：${url}`);
      }
    }
  }

  if (emptyAltCount) warnings.push(`${emptyAltCount}/${imageCount} 个 Markdown 图片未填写 alt，页面会使用文章标题作为回退说明`);

  const articleFiles = (await readdir(articleDir)).filter((file) => file.endsWith(".md"));
  for (const file of articleFiles) {
    if (!files.includes(file)) warnings.push(`未在 index.json 登记的 Markdown：${file}`);
  }

  if (!site?.analytics || !["busuanzi", "none"].includes(site.analytics.provider)) {
    errors.push('site.json 的 analytics.provider 只能是 "busuanzi" 或 "none"');
  }

  if (!site?.comments || !["giscus", "none"].includes(site.comments.provider)) {
    errors.push('site.json 的 comments.provider 只能是 "giscus" 或 "none"');
  } else if (site.comments.provider === "giscus") {
    if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(site.comments.repo ?? "")) {
      errors.push("site.json 的 comments.repo 必须是 owner/repository 格式");
    }
    if (!/^R_/.test(site.comments.repoId ?? "")) errors.push("site.json 缺少有效的 Giscus repoId");
    if (!site.comments.category) errors.push("site.json 缺少 Giscus category");
    if (!/^DIC_/.test(site.comments.categoryId ?? "")) errors.push("site.json 缺少有效的 Giscus categoryId");
  }

  return {
    errors,
    warnings,
    stats: {
      series: seriesIds.length,
      videos: videosData.videos.length,
      visibleVideos: visibleBvids.size,
      categories: articlesData.categories.length,
      articles: articlesData.articles.length,
      images: imageCount,
      referencedAssets: referencedAssets.size,
    },
  };
}

async function run() {
  const result = await validateContent();
  for (const warning of result.warnings) console.warn(`警告：${warning}`);
  if (result.errors.length) {
    for (const error of result.errors) console.error(`错误：${error}`);
    console.error(`内容校验失败，共 ${result.errors.length} 个错误`);
    process.exitCode = 1;
    return;
  }
  const stats = result.stats;
  console.log(
    `内容校验通过：${stats.series} 个系列、${stats.visibleVideos}/${stats.videos} 个可见视频、` +
      `${stats.categories} 个分类、${stats.articles} 篇文章、${stats.images} 张正文图片`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await run();
}
