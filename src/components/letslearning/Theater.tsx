import { useContent } from "../../content/ContentContext";
import type { Video } from "../../content/types";
import { coverSrcSet, smallCover } from "../../content/videoAssets";
import { viewsLabel } from "../../content/format";
import VideoCard from "./VideoCard";

interface Props {
  current: Video;
  featured: Video[];
  active: boolean;
  onActivate: () => void;
  onSelect: (video: Video) => void;
}

/** 站内播放器：点一下才加载 B 站播放器；下面是精选。 */
export default function Theater({ current, featured, active, onActivate, onSelect }: Props) {
  const { videosData } = useContent();
  const seriesName = videosData.series.find((series) => series.id === current.series)?.name ?? "";

  return (
    <section id="watch" className="mx-auto max-w-6xl scroll-mt-20 px-4 sm:px-6">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-neutral-100">
        {active ? (
          <iframe
            key={current.bvid}
            src={`https://player.bilibili.com/player.html?bvid=${current.bvid}&autoplay=0&high_quality=1&danmaku=0`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="fullscreen; picture-in-picture"
            allowFullScreen
            title={current.fullTitle}
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            key={current.bvid}
            type="button"
            onClick={onActivate}
            className="group absolute inset-0 h-full w-full"
            aria-label={`播放视频：${current.fullTitle}`}
          >
            <img
              src={smallCover(current)}
              srcSet={coverSrcSet(current)}
              sizes="(max-width: 1151px) calc(100vw - 48px), 1104px"
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-neutral-900 shadow group-hover:bg-neutral-100">
              <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6 fill-current" aria-hidden>
                <path d="M8 5.14v13.72c0 .9.98 1.45 1.74.97l11.02-6.86a1.15 1.15 0 0 0 0-1.94L9.74 4.17A1.14 1.14 0 0 0 8 5.14z" />
              </svg>
            </span>
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-neutral-900">{current.title}</h2>
          <p className="mt-1 text-sm text-neutral-500">
            {[seriesName, current.episode, current.duration, viewsLabel(current.views)].filter(Boolean).join(" · ")}
          </p>
          {current.subtitle && <p className="mt-1 text-sm text-neutral-500">{current.subtitle}</p>}
        </div>
        <a
          href={`https://www.bilibili.com/video/${current.bvid}`}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 text-sm text-neutral-500 underline-offset-4 hover:text-neutral-900 hover:underline"
        >
          在 B 站打开 ↗
        </a>
      </div>

      {featured.length > 0 && (
        <div className="mt-12">
          <h3 className="text-sm font-medium text-neutral-500">精选</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3">
            {featured.map((video) => (
              <li key={video.bvid}>
                <VideoCard video={video} onSelect={onSelect} playing={active && video.bvid === current.bvid} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
