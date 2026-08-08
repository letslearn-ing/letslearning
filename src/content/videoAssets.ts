import type { Video } from "./types";

export function smallCover(video: Video): string {
  return `/covers-small/${video.bvid}.jpg`;
}

export function coverSrcSet(video: Video): string {
  return `${smallCover(video)} 640w, /${video.cover.replace(/^\//, "")} 1280w`;
}

export const CARD_COVER_SIZES = "(max-width: 639px) calc(100vw - 48px), (max-width: 1023px) calc(50vw - 36px), 350px";
