import { useSyncExternalStore } from "react";

const subscribeNothing = () => () => {};

/**
 * 构建时预渲染（在 Node 里，没有浏览器）和浏览器接管预渲染页面的那一次都是 false，之后是 true。
 * 只有浏览器里才有的东西（访问统计、全屏按钮）等它变成 true 再画：和预渲染的 HTML 对得上，构建时也不会去请求统计。
 */
export function useInBrowser() {
  return useSyncExternalStore(subscribeNothing, () => true, () => false);
}
