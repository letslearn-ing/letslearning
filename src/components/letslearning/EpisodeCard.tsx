import type { MouseEvent } from "react";
import type { Video } from "../../content/types";
import { coverSrcSet, episodeNumber, smallCover } from "../../content/videoAssets";
import { videoPath } from "../../content/videoMeta";

interface Props {
  video: Video;
  onPlay: (video: Video) => void;
  /** 系列的第一期：标“从这里开始”；large 时占两格、字更大 */
  first?: boolean;
  large?: boolean;
}

/**
 * 一期视频：封面、细体大期号、标题、副标题和时长。
 * 是链接（指向这一期自己的页面，爬虫和新标签页打开都走它）；直接点还是像以前一样在这里弹出播放器。
 */
export default function EpisodeCard({ video, onPlay, first = false, large = false }: Props) {
  const number = episodeNumber(video.episode);
  const play = (event: MouseEvent<HTMLAnchorElement>) => {
    // 按着 ⌘ / Ctrl / Shift、点中键：照链接走（新标签页打开这一期的页面）
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onPlay(video);
  };

  return (
    <a href={videoPath(video)} onClick={play} className="group block w-full text-left">
      <span className="relative block overflow-hidden rounded-2xl bg-stone-100 ring-1 ring-black/5">
        <img
          src={smallCover(video)}
          srcSet={coverSrcSet(video)}
          sizes={large ? "(max-width: 1023px) calc(100vw - 48px), 640px" : "(max-width: 639px) calc(100vw - 32px), 320px"}
          alt=""
          loading="lazy"
          decoding="async"
          className="aspect-video w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <span className="absolute bottom-3 right-3 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white">
          {video.duration}
        </span>
      </span>
      <span className="mt-4 flex items-start gap-4">
        <span
          className={`shrink-0 font-light tabular-nums leading-none text-stone-300 transition-colors group-hover:text-stone-900 ${
            large ? "w-14 text-5xl" : "w-9 text-3xl"
          }`}
          aria-hidden={!number}
        >
          {number || "—"}
        </span>
        <span className="min-w-0">
          {/* 标签放在封面下面：封面上到处是字，放上去会挡住 */}
          {first && (
            <span className="mb-1.5 inline-block rounded-full bg-stone-900 px-2.5 py-0.5 text-[11px] font-medium text-white">
              从这里开始
            </span>
          )}
          <span
            className={`block font-medium leading-snug text-stone-900 group-hover:underline ${
              large ? "text-xl" : "text-[15px]"
            }`}
          >
            {video.title}
          </span>
          {video.subtitle && <span className="mt-1 block text-sm leading-snug text-stone-500">{video.subtitle}</span>}
        </span>
      </span>
    </a>
  );
}
