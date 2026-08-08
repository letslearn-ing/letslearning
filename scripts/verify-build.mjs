import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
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

const sharedGiscusTheme = await read("giscus-themes/shared.css");
assert.match(sharedGiscusTheme, /\.gsc-comment-box/);
for (const theme of ["liquid-dark.css", "liquid-light.css", "neumorphic.css"]) {
  const css = await read(`giscus-themes/${theme}`);
  assert.match(css, /@import url\("\.\/shared\.css"\)/);
  assert.match(css, /--ll-card:/);
}
const assetFiles = await readdir(path.join(dist, "assets"));
const clientSources = await Promise.all(
  assetFiles.filter((file) => file.endsWith(".js")).map((file) => read(`assets/${file}`))
);
assert.match(clientSources.join("\n"), /giscus-themes/);

const articlesIndex = await read("articles/index.html");
assert.match(articlesIndex, /<title>文章与学习笔记 · LetsLearning<\/title>/);
assert.match(articlesIndex, /rel="canonical" href="https:\/\/letslearn\.ing\/articles\/"/);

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
await access(path.join(dist, ".nojekyll"));

console.log(`构建验证通过：${articlesData.articles.length} 个文章入口及站点元数据完整`);
