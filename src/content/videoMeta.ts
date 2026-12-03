import type { Series, Video } from "./types";
import { durationSeconds, episodeNumber } from "./videoAssets";
import type { VideoIntro } from "./videoIntros";

const SITE_URL = "https://letslearn.ing";

/** 每一期自己的页面：/videos/BV号/（BV 号不会变，期号以后可能重排） */
export function videoPath(video: Video) {
  return `/videos/${video.bvid}/`;
}

/** B 站的站外播放器 */
export function playerUrl(bvid: string, autoplay: boolean) {
  return `https://player.bilibili.com/player.html?bvid=${bvid}${autoplay ? "&autoplay=1&high_quality=1&danmaku=0" : ""}`;
}

/** “从0开始的 C++ 算法课 · 第 20 期”；没有期号的（“AI 实践”）写“系列名 · AI 实践” */
export function episodeLabel(video: Video, series: Series | undefined) {
  return [series?.name, video.episode.replace(/^AI 原理课 · /, "第 ").replace(/^第 (\d+)$/, "第 $1 期")].filter(Boolean).join(" · ");
}

/** “07:08”“1:02:03” → ISO 8601 的时长 “PT7M8S” */
export function isoDuration(duration: string) {
  const seconds = durationSeconds(duration);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `PT${hours ? `${hours}H` : ""}${minutes ? `${minutes}M` : ""}${seconds % 60}S`;
}

/** 介绍的第一段（太短就接上后面的，列表用分号连起来），当这一页在搜索结果里的简介；太长就截断 */
function summary(video: Video, intro: VideoIntro | undefined) {
  const parts: string[] = [];
  for (const block of intro?.blocks ?? []) {
    parts.push(block.type === "p" ? block.text : `${block.items.join("；")}。`);
    if (parts.join("").length >= 40) break;
  }
  const text = parts.join("") || [video.title, video.subtitle].filter(Boolean).join("：");
  return text.length > 120 ? `${text.slice(0, 119)}…` : text;
}

/**
 * 每一期页面的标题、简介和结构化数据。页面里（src/pages/VideoPage.tsx）和构建时写进 HTML（scripts/postbuild.mjs，经 src/entry-server.ts）都用这一个，两边一样。
 */
export function videoPageMeta(video: Video, series: Series | undefined, intro: VideoIntro | undefined) {
  const number = episodeNumber(video.episode);
  // 搜索结果里的标题：有期号的写“标题 · 系列名 第 N 期”，没有的写“标题 · AI 实践”
  const title = number && series ? `${video.title} · ${series.name} 第 ${number} 期` : `${video.title} · ${video.episode}`;
  const description = summary(video, intro);
  const url = `${SITE_URL}${videoPath(video)}`;
  const name = video.subtitle ? `${video.title}：${video.subtitle}` : video.title;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "视频", item: `${SITE_URL}/videos/` },
        { "@type": "ListItem", position: 2, name, item: url },
      ],
    },
  ];
  // Google 的视频结构化数据要有发布时间（同步脚本从 B 站写进 videos.json）；没有就不写这一段
  if (video.pubdate) {
    graph.unshift({
      "@type": "VideoObject",
      name,
      description,
      thumbnailUrl: [`${SITE_URL}/${video.cover.replace(/^\//, "")}`],
      uploadDate: video.pubdate,
      duration: isoDuration(video.duration),
      embedUrl: playerUrl(video.bvid, false),
      inLanguage: "zh-CN",
      ...(series ? { isPartOf: { "@type": "CreativeWorkSeries", name: series.name } } : {}),
      author: { "@type": "Organization", name: "LetsLearning", url: `${SITE_URL}/` },
    });
  }
  return { title, description, path: videoPath(video), jsonLd: { "@context": "https://schema.org", "@graph": graph } };
}
