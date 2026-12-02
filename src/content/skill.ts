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
  demos: [
    { id: "shortest-path", title: "快递站到各村的最短距离", topic: "最短路 · Dijkstra" },
    { id: "climbing-stairs", title: "爬楼梯", topic: "动态规划" },
  ] satisfies SkillDemo[],
};

export function demoAsset(id: string, ext: "html" | "mp4" | "jpg") {
  return `/skill/slow-mo-algo/${id}.${ext}`;
}
