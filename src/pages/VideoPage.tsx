import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import Seo from "../components/letslearning/Seo";
import { useContent } from "../content/ContentContext";
import type { Video } from "../content/types";
import { coverSrcSet, episodeNumber, formatCount, smallCover } from "../content/videoAssets";
import { videoIntros } from "../content/videoIntros";
import { episodeLabel, playerUrl, videoPageMeta, videoPath } from "../content/videoMeta";
import NotFoundPage from "./NotFoundPage";

/** 封面加播放按钮；点了才换成 B 站的播放器（不点就不加载播放器） */
function InlinePlayer({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative mt-10 aspect-video overflow-hidden rounded-2xl bg-black ring-1 ring-black/5 sm:rounded-3xl">
      {playing ? (
        <iframe
          src={playerUrl(video.bvid, true)}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          title={video.fullTitle}
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 block" aria-label={`播放：${video.title}`}>
          <img
            src={smallCover(video)}
            srcSet={coverSrcSet(video)}
            sizes="(max-width: 1023px) calc(100vw - 32px), 976px"
            alt=""
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
          {/* 按钮放左下角（和 Skill 页的样例一样）：封面正中一般是标题字，放中间会挡住 */}
          <span className="absolute inset-0 flex items-end justify-start p-4 transition-colors group-hover:bg-black/10 sm:p-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white py-3 pl-5 pr-6 text-sm font-medium text-stone-900 shadow-lg">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
                <path d="M8 5.14v13.72c0 .9.98 1.45 1.74.97l11.02-6.86a1.15 1.15 0 0 0 0-1.94L9.74 4.17A1.14 1.14 0 0 0 8 5.14z" />
              </svg>
              播放
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

/** 上一期 / 下一期 */
function Neighbor({ video, label, align }: { video: Video; label: string; align: "left" | "right" }) {
  return (
    <Link
      to={videoPath(video)}
      className={`group flex items-center gap-4 rounded-2xl bg-stone-100 p-4 hover:bg-stone-200/70 ${align === "right" ? "sm:flex-row-reverse sm:text-right" : ""}`}
    >
      <img src={smallCover(video)} alt="" loading="lazy" decoding="async" className="aspect-video w-28 shrink-0 rounded-lg object-cover" />
      <span className="min-w-0">
        <span className="block text-xs text-stone-500">{label}</span>
        <span className="mt-1 block text-[15px] font-medium leading-snug text-stone-900 group-hover:underline">{video.title}</span>
      </span>
    </Link>
  );
}

/** 每一期自己的页面：/videos/BV号/（2026-12-04）。播放器、介绍（src/content/video-intros.md）、上一期下一期 */
export default function VideoPage() {
  const { bvid } = useParams();
  const { videosData } = useContent();
  const video = videosData.videos.find((item) => item.bvid === bvid);

  // 站内点上一期、下一期换页时回到顶上（第一次打开不用动）
  const opened = useRef(false);
  useEffect(() => {
    if (!opened.current) {
      opened.current = true;
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [bvid]);

  if (!video) return <NotFoundPage />;

  const series = videosData.series.find((item) => item.id === video.series);
  const list = videosData.videos.filter((item) => item.series === video.series);
  const position = list.indexOf(video);
  const previous = list[position - 1];
  const next = list[position + 1];
  const intro = videoIntros.get(video.bvid);
  const meta = videoPageMeta(video, series, intro);
  const views = formatCount(video.views, "次");
  const neighborLabel = (item: Video, word: string) => (episodeNumber(item.episode) ? `${word} · 第 ${episodeNumber(item.episode)} 期` : word);

  return (
    <>
      <Seo title={meta.title} description={meta.description} path={meta.path} jsonLd={meta.jsonLd} />
      <article className="ll-container pt-12 sm:pt-20">
        <nav aria-label="位置" className="flex flex-wrap items-center gap-2 text-sm text-stone-500">
          <Link to="/videos" className="hover:text-stone-900">
            视频
          </Link>
          <span aria-hidden>/</span>
          <span>{episodeLabel(video, series)}</span>
        </nav>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-stone-900 sm:text-6xl">{video.title}</h1>
        {video.subtitle && <p className="mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-stone-500">{video.subtitle}</p>}

        <InlinePlayer key={video.bvid} video={video} />
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-stone-500">
          <span>时长 {video.duration}</span>
          {video.pubdate && <span>{video.pubdate.slice(0, 10)} 发布</span>}
          <span>
            播放 {views.value} {views.unit}
          </span>
          <a href={`https://www.bilibili.com/video/${video.bvid}`} target="_blank" rel="noreferrer" className="text-stone-900 hover:underline">
            在 B 站看 ↗
          </a>
        </p>

        {intro && intro.blocks.length > 0 && (
          <section aria-labelledby="video-intro" className="mt-14 max-w-2xl">
            <h2 id="video-intro" className="text-2xl font-semibold tracking-tight text-stone-900">
              这一期讲什么
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-stone-700">
              {intro.blocks.map((block, index) =>
                block.type === "p" ? (
                  <p key={index}>{block.text}</p>
                ) : (
                  <ul key={index} className="list-disc space-y-1.5 pl-5">
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )
              )}
            </div>
            {intro.prerequisite && <p className="mt-6 text-sm text-stone-500">建议先看：{intro.prerequisite}</p>}
          </section>
        )}

        {(previous || next) && (
          <nav aria-label="上一期和下一期" className="mt-16 grid gap-4 sm:grid-cols-2">
            {previous ? <Neighbor video={previous} label={neighborLabel(previous, "上一期")} align="left" /> : <span aria-hidden className="hidden sm:block" />}
            {next && <Neighbor video={next} label={neighborLabel(next, "下一期")} align="right" />}
          </nav>
        )}
        <p className="mt-10 text-sm">
          <Link to="/videos" className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-[6px] hover:decoration-stone-900">
            ← 全部视频
          </Link>
        </p>
      </article>
    </>
  );
}
