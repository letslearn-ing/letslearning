import assert from "node:assert/strict";
import { access, readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const articlesData = JSON.parse(await readFile(path.join(root, "public/content/articles/index.json"), "utf8"));

async function read(relativePath) {
  return readFile(path.join(dist, relativePath), "utf8");
}

const home = await read("index.html");
assert.match(home, /<base href="\/"/);
assert.match(home, /src="\/assets\//);
assert.doesNotMatch(home, /ll-redirect|repoBase/);
assert.match(home, /application\/ld\+json/);
const entryScript = home.match(/src="(\/assets\/[^\"]+\.js)"/)?.[1];
assert.ok(entryScript, "首页应引用构建后的入口脚本");
const entrySource = await read(entryScript.slice(1));
assert.match(entrySource, /sourceMappingURL=/);
await access(path.join(dist, `${entryScript.slice(1)}.map`));

// 整站只有一种样式：不再有主题切换，评论区用 Giscus 自带的浅色主题
assert.doesNotMatch(home, /ll-theme/);
// 版面宽度：默认原来的宽度；点过“加宽”的访客，页面画出来之前就换成宽版（每个静态入口都要有这段）
for (const entry of ["index.html", "videos/index.html", "skill/index.html", "404.html"]) {
  assert.match(await read(entry), /localStorage\.getItem\("ll-layout"\) === "wide"/, `${entry} 里要有读版面宽度的脚本`);
}
const assetFiles = await readdir(path.join(dist, "assets"));
const clientSources = await Promise.all(
  assetFiles.filter((file) => file.endsWith(".js")).map((file) => read(`assets/${file}`))
);
assert.match(clientSources.join("\n"), /giscus\.app/);
const cssFiles = assetFiles.filter((file) => file.endsWith(".css"));
const css = (await Promise.all(cssFiles.map((file) => read(`assets/${file}`)))).join("\n");
assert.match(css, /html\[data-layout=(wide|"wide")\] \.ll-container/, "样式里要有宽版的版心");
assert.match(css, /html\[data-layout=(wide|"wide")\] \.wide\\:xl\\:grid-cols-3/, "样式里要有宽版的视频三列");

const videosPage = await read("videos/index.html");
assert.match(videosPage, /<title>视频 · LetsLearning<\/title>/);
assert.match(videosPage, /rel="canonical" href="https:\/\/letslearn\.ing\/videos\/"/);

// 预渲染（src/entry-server.ts，scripts/postbuild.mjs 写进去的）：正文直接在 HTML 里、在该在的位置，
// 不运行 JavaScript 也看得到；不能是“正在加载…”，也不能藏起来等脚本换上（React 把大块拆开时会这样）
const escapeText = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const rootOf = (html) => html.slice(html.indexOf('<div id="root"'), html.lastIndexOf("</body>"));
for (const [entry, html] of [["index.html", home], ["videos/index.html", videosPage], ["skill/index.html", await read("skill/index.html")]]) {
  const body = rootOf(html);
  assert.doesNotMatch(body, /^<div id="root"><\/div>/, `${entry} 的正文应该预渲染进 HTML`);
  const route = entry === "index.html" ? "/" : `/${entry.replace(/index\.html$/, "")}`;
  assert.ok(body.startsWith(`<div id="root" data-prerendered="${route}">`), `${entry} 要记着是哪一页画的（${route}），浏览器核对地址用`);
  assert.match(body, /<h1[ >]/, `${entry} 的预渲染正文里要有标题`);
  assert.ok(!body.includes("正在加载"), `${entry} 的预渲染正文不该是“正在加载…”`);
  assert.doesNotMatch(body, /<template|<div hidden/, `${entry} 的正文不该藏起来等脚本换上`);
  assert.doesNotMatch(body, /<noscript>/, `${entry} 预渲染了正文，不用 noscript`);
  assert.equal((html.match(/application\/ld\+json/g) ?? []).length, 1, `${entry} 只该有一份结构化数据`);
}
const visibleVideos = JSON.parse(await readFile(path.join(root, "public/content/videos.json"), "utf8")).videos.filter((video) => !video.hidden);
for (const video of visibleVideos) {
  assert.ok(rootOf(videosPage).includes(escapeText(video.title)), `视频页的预渲染正文里要有《${video.title}》`);
}
assert.ok(rootOf(home).includes("讲清楚"), "首页的预渲染正文里要有标语");
// 404 不预渲染：任何不存在的地址都用它，地址不一样，浏览器里照旧现画
assert.match(await read("404.html"), /<div id="root"><\/div>/);

// 网站图标（2026-12-04 换成作者的头像）：页面引用的几个文件都要在；原来字母 L 的 favicon.svg 删了，不能再引用（浏览器会优先用 SVG）
for (const icon of ["favicon-32.png", "favicon-192.png", "apple-touch-icon.png", "favicon.ico"]) await access(path.join(dist, icon));
assert.doesNotMatch(home, /favicon\.svg/, "不该再引用字母 L 的 favicon.svg");

// Search Console 的验证（2026-12-04）：首页要一直带着，删了就失去验证
assert.match(home, /<meta name="google-site-verification" content="S9CVI-07Ch_arXzr4y_S6bdvUQfsONjME3hthmuTGxA" \/>/, "首页要有 Google Search Console 的验证标记");

// 首页标题里有会被搜的词（作者 2026-12-04 要的；只写在标题和简介里，页面上不藏字）
assert.match(home, /<title>LetsLearning · 从0开始的 C\+\+ 算法课、AI 原理课<\/title>/);
assert.match(home, /"@type":"Organization"/, "首页的结构化数据要说明 LetsLearning 是谁");

// 每一期自己的页面（2026-12-04）：/videos/BV号/，预渲染，有介绍的显示介绍，结构化数据有发布时间，进 sitemap，视频页的卡片链到它
const introSource = await readFile(path.join(root, "src/content/video-intros.md"), "utf8");
const introBvids = [...introSource.replace(/<!--[\s\S]*?-->/g, "").matchAll(/^##\s+(BV[0-9A-Za-z]+)/gm)].map((match) => match[1]);
const knownBvids = new Set(JSON.parse(await readFile(path.join(root, "public/content/videos.json"), "utf8")).videos.map((video) => video.bvid));
for (const bvid of introBvids) assert.ok(knownBvids.has(bvid), `video-intros.md 里的 ${bvid} 不在 videos.json 里（BV 号写错了？）`);
assert.equal(new Set(introBvids).size, introBvids.length, "video-intros.md 里有重复的 BV 号");
const sitemapText = await read("sitemap.xml");
for (const video of visibleVideos) {
  const entry = `videos/${video.bvid}/index.html`;
  const html = await read(entry);
  const body = rootOf(html);
  assert.ok(body.startsWith(`<div id="root" data-prerendered="/videos/${video.bvid}/">`), `${entry} 的正文应该预渲染进 HTML`);
  assert.ok(body.includes(`>${escapeText(video.title)}</h1>`), `${entry} 的大标题应该是《${video.title}》`);
  assert.ok(!body.includes("正在加载") && !/<template|<div hidden/.test(body), `${entry} 的正文不该是“正在加载…”或藏起来`);
  assert.ok(html.includes(`rel="canonical" href="https://letslearn.ing/videos/${video.bvid}/"`), `${entry} 的 canonical 不对`);
  assert.equal((html.match(/application\/ld\+json/g) ?? []).length, 1, `${entry} 只该有一份结构化数据`);
  if (video.pubdate) assert.ok(html.includes(`"uploadDate":"${video.pubdate}"`), `${entry} 的结构化数据要有发布时间`);
  if (introBvids.includes(video.bvid)) assert.ok(body.includes("这一期讲什么"), `${entry} 写了介绍，页面上要有`);
  assert.ok(sitemapText.includes(`<loc>https://letslearn.ing/videos/${video.bvid}/</loc>`), `sitemap 里要有 ${video.bvid}`);
  assert.ok(rootOf(videosPage).includes(`href="/videos/${video.bvid}/"`), `视频页的卡片要链到 ${video.bvid} 自己的页面`);
}

// Skill：slow-mo-algo 的介绍页，可以被收录；样例网页、预览视频、封面图都在（scripts/skill-demos.mjs 生成的）
const skillPage = await read("skill/index.html");
assert.match(skillPage, /<meta name="robots" content="index,follow"/);
assert.match(skillPage, /<title>slow-mo-algo：按一下，演一步 · LetsLearning<\/title>/);
assert.match(skillPage, /rel="canonical" href="https:\/\/letslearn\.ing\/skill\/"/);
assert.match(skillPage, /"@type":"SoftwareApplication"/);
const skillVersion = (await readFile(path.join(root, "src/content/skill.ts"), "utf8")).match(/VERSION = "([\d.]+)"/)?.[1];
assert.ok(skillVersion, "src/content/skill.ts 里应该有 VERSION");
assert.ok(skillPage.includes(`releases/download/v${skillVersion}/slow-mo-algo-v${skillVersion}.zip`), "下载地址要和版本号一致");
for (const demo of ["shortest-path", "climbing-stairs"]) {
  const demoPath = path.join(dist, "skill/slow-mo-algo", `${demo}.html`);
  const demoHtml = await readFile(demoPath, "utf8");
  assert.match(demoHtml, /MIT License/, `${demo}.html 里要有播放器的 MIT 声明`);
  assert.match(demoHtml, /<meta name="robots" content="noindex">/, `${demo}.html 不单独进搜索引擎`);
  assert.doesNotMatch(demoHtml, /font-family:"Noto Sans SC";src:url\(data:/, `${demo}.html 不该再嵌 Noto Sans SC`);
  assert.ok((await stat(demoPath)).size < 6 * 1024 * 1024, `${demo}.html 应该小于 6 MB`);
  await access(path.join(dist, "skill/slow-mo-algo", `${demo}.mp4`));
  await access(path.join(dist, "skill/slow-mo-algo", `${demo}.jpg`));
}
// 下载次数的备份（scripts/skill-downloads.mjs 写的）：构建时连不上 GitHub 就没有这个文件，不算错；有的话格式要对
const downloadsSnapshot = (await readFile(path.join(root, "src/content/skill.ts"), "utf8")).match(/downloadsSnapshot: "([^"]+)"/)?.[1];
assert.ok(downloadsSnapshot, "src/content/skill.ts 里应该有 downloadsSnapshot");
try {
  const saved = JSON.parse(await readFile(path.join(dist, downloadsSnapshot), "utf8"));
  assert.ok(Array.isArray(saved.releases) && saved.releases.every((release) => Array.isArray(release.assets)), "下载次数备份的格式不对");
  assert.ok(!Number.isNaN(Date.parse(saved.checkedAt)), "下载次数备份要有 checkedAt");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
  console.warn("没有下载次数的备份（构建时没读到 GitHub），页面上只用现读的数");
}

// 文章可以暂时为空：有文章时检查文章页，没有时文章页不该生成
const hasArticles = articlesData.articles.length > 0;
if (hasArticles) {
  const articlesIndex = await read("articles/index.html");
  assert.match(articlesIndex, /<title>文章 · LetsLearning<\/title>/);
  assert.match(articlesIndex, /rel="canonical" href="https:\/\/letslearn\.ing\/articles\/"/);
} else {
  await assert.rejects(access(path.join(dist, "articles")), "没有文章时不应生成 articles/ 目录");
}

for (const article of articlesData.articles) {
  const html = await read(`articles/${article.slug}/index.html`);
  const escapedTitle = article.title.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  assert.ok(html.includes(`<title>${escapedTitle} · LetsLearning</title>`));
  assert.match(html, /<meta property="og:type" content="article"/);
  assert.match(html, new RegExp(`https://letslearn\\.ing/articles/${article.slug}/`));
  assert.match(html, /application\/ld\+json/);
}

const notFound = await read("404.html");
assert.match(notFound, /<meta name="robots" content="noindex,nofollow"/);
assert.match(notFound, /src="\/assets\//);
assert.doesNotMatch(notFound, /location\.replace/);

const robots = await read("robots.txt");
assert.match(robots, /Sitemap: https:\/\/letslearn\.ing\/sitemap\.xml/);
const sitemap = await read("sitemap.xml");
for (const article of articlesData.articles) assert.match(sitemap, new RegExp(`/articles/${article.slug}/`));
assert.match(sitemap, /\/videos\//);
if (!hasArticles) assert.doesNotMatch(sitemap, /\/articles\//);
assert.match(sitemap, /<loc>https:\/\/letslearn\.ing\/skill\/<\/loc>/);
await access(path.join(dist, ".nojekyll"));

console.log(`构建验证通过：首页、视频页、Skill 页、${articlesData.articles.length} 篇文章的入口及站点元数据完整`);
