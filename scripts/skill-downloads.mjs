// Skill 页“已下载 N 次”的备份：构建时从 GitHub Releases 接口读一次，存一份在网站上（src/content/skill.ts 的 downloadsSnapshot）。
// 访客打开页面时两处一起读：GitHub 现读的到了就用它，读不到（连不上 GitHub、超过每小时 60 次）就用这一份。
// 部署流程每 6 小时重新构建一次（.github/workflows/deploy.yml），这一份一般不超过 6 小时（GitHub 忙的时候定时任务会推迟）。
// 读不到 GitHub 时只提示、不让构建失败：这次就不写备份，页面上照旧从 GitHub 现读。
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skillSource = await readFile(path.join(ROOT, "src/content/skill.ts"), "utf8");
const api = skillSource.match(/releasesApi: "([^"]+)"/)?.[1];
const snapshot = skillSource.match(/downloadsSnapshot: "([^"]+)"/)?.[1];
if (!api || !snapshot) throw new Error("src/content/skill.ts 里要有 releasesApi 和 downloadsSnapshot");

const headers = { Accept: "application/vnd.github+json", "User-Agent": "website-build" };
// GitHub Actions 里带上自动给的令牌：不带的话，共用的构建机 IP 每小时 60 次的额度可能被别人用完
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

try {
  const response = await fetch(api, { headers, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const releases = await response.json();
  if (!Array.isArray(releases)) throw new Error("返回的不是版本列表");
  // 只留算次数要用的：每个文件的名字和下载次数（页面上和现读的数用同一个函数 countZipDownloads 算）
  const kept = releases.map((release) => ({
    assets: (release.assets ?? []).map(({ name, download_count }) => ({ name, download_count })),
  }));
  const out = path.join(ROOT, "dist", snapshot);
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, `${JSON.stringify({ checkedAt: new Date().toISOString(), releases: kept })}\n`);
  const zips = kept.flatMap((release) => release.assets).filter((asset) => /^slow-mo-algo-v[\d.]+\.zip$/.test(asset.name));
  const total = zips.reduce((sum, asset) => sum + asset.download_count, 0);
  console.log(`Skill 下载次数的备份：${path.relative(ROOT, out)}（${zips.length} 个 zip，共 ${total} 次）`);
} catch (error) {
  console.warn(`没读到 GitHub 的下载次数（${error.message}），这次不写备份；页面上照旧从 GitHub 现读。`);
}
