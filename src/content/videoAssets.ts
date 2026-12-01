import type { Video } from "./types";

/** 640px 宽的小封面 */
export function smallCover(video: Video): string {
  return `/covers-small/${video.bvid}.jpg`;
}

/** 小封面 640w、大封面 1280w，浏览器按显示宽度选 */
export function coverSrcSet(video: Video): string {
  return `${smallCover(video)} 640w, /${video.cover.replace(/^\//, "")} 1280w`;
}

/** “07:08”“1:02:03” → 秒 */
export function durationSeconds(duration: string): number {
  return duration.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

/** 一组视频的总时长：一小时以上写“3.2 小时”，以下写“19 分钟” */
export function totalDuration(videos: Video[]): { value: string; unit: string } {
  const seconds = videos.reduce((sum, video) => sum + durationSeconds(video.duration), 0);
  return seconds >= 3600
    ? { value: (seconds / 3600).toFixed(1), unit: "小时" }
    : { value: String(Math.round(seconds / 60)), unit: "分钟" };
}

/** 计数：十万以上“163 万”，一万以上“5.1 万”，再小就照写 */
export function formatCount(count: number, smallUnit = ""): { value: string; unit: string } {
  if (count >= 100000) return { value: String(Math.round(count / 10000)), unit: "万" };
  if (count >= 10000) return { value: (count / 10000).toFixed(1), unit: "万" };
  return { value: String(count), unit: smallUnit };
}

/** 一组视频的总播放：“132 万”“4.4 万” */
export function totalViews(videos: Video[]): { value: string; unit: string } {
  return formatCount(
    videos.reduce((sum, video) => sum + video.views, 0),
    "次"
  );
}

/** 期号：“第 00 期”“AI 原理课 · 01”取末尾的数字；没有数字的（如“AI 实践”）返回空 */
export function episodeNumber(episode: string): string {
  return episode.match(/(\d+)\s*期?\s*$/)?.[1] ?? "";
}
