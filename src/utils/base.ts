/**
 * 运行时检测部署基础路径：
 * - 根站点（leemiao.github.io）：返回 "/"
 * - 项目子页面（leemiao.github.io/<repo>/）：返回 "/<repo>"
 *
 * 原理：应用内一级路由是已知的（articles 等）。
 * 若 URL 第一段不是应用路由，则它必是 GitHub Pages 的仓库名前缀。
 */
const APP_ROUTES = ["articles"];

export function repoBase(): string {
  if (typeof window === "undefined") return "/";
  const seg = window.location.pathname.split("/").filter(Boolean);
  if (seg.length > 0 && !APP_ROUTES.includes(seg[0])) {
    return `/${seg[0]}`;
  }
  return "/";
}
