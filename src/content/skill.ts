/**
 * Skill 页（/skill/）的数据。slow-mo-algo 发新版本时：改这里的版本号和发布日期，
 * 再跑 `node scripts/skill-demos.mjs ../slow-mo-algo --video` 重新生成样例网页和预览（见 内容更新指南.md）。
 */
const REPO = "https://github.com/letslearn-ing/slow-mo-algo";
const VERSION = "0.6.0";

export interface SkillDemo {
  /** 文件名：public/skill/slow-mo-algo/{id}.html、.mp4、.jpg */
  id: string;
  title: string;
  topic: string;
}

export const slowMoAlgo = {
  name: "slow-mo-algo",
  version: VERSION,
  released: "2026-12-02",
  repo: REPO,
  download: `${REPO}/releases/download/v${VERSION}/slow-mo-algo-v${VERSION}.zip`,
  changelog: `${REPO}/blob/main/CHANGELOG.md`,
  /** 下载次数从这里读：GitHub 的接口，不用登录、允许网页直接读（每个访客每小时 60 次） */
  releasesApi: "https://api.github.com/repos/letslearn-ing/slow-mo-algo/releases?per_page=100",
  /**
   * 网站自己存的一份下载次数，给连不上 GitHub 接口的访客看：构建时从 releasesApi 读一次写进来
   * （scripts/skill-downloads.mjs），部署流程每 6 小时重新构建一次，所以一般不超过 6 小时（GitHub 忙的时候定时任务会推迟）。
   */
  downloadsSnapshot: "/skill/slow-mo-algo/downloads.json",
  demos: [
    { id: "shortest-path", title: "快递站到各村的最短距离", topic: "最短路 · Dijkstra" },
    { id: "climbing-stairs", title: "爬楼梯", topic: "动态规划" },
  ] satisfies SkillDemo[],
};

export function demoAsset(id: string, ext: "html" | "mp4" | "jpg") {
  return `/skill/slow-mo-algo/${id}.${ext}`;
}

/** GitHub Releases 接口返回的、算下载次数要用的那部分（网站存的那份也是这个样子） */
export type ReleaseList = { assets: { name: string; download_count: number }[] }[];

/** 把每个版本 Releases 里 slow-mo-algo-vX.Y.Z.zip 的下载次数加起来（不含 git clone 和 GitHub 自动生成的源码包） */
export function countZipDownloads(releases: ReleaseList) {
  return releases
    .flatMap((release) => release.assets)
    .filter((asset) => /^slow-mo-algo-v[\d.]+\.zip$/.test(asset.name))
    .reduce((sum, asset) => sum + asset.download_count, 0);
}
