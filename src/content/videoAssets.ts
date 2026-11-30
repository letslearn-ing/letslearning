import type { Video } from "./types";

export function smallCover(video: Video): string {
  return `/covers-small/${video.bvid}.jpg`;
}

export function coverSrcSet(video: Video): string {
  return `${smallCover(video)} 640w, /${video.cover.replace(/^\//, "")} 1280w`;
}

// 视频卡片：1024px 以下两列，以上三列（容器 1152px，两边留 24px，列间 16px）。
export const CARD_COVER_SIZES = "(max-width: 1023px) calc(50vw - 24px), 360px";
