import { Fragment } from "react";
import type { Video } from "../../content/types";
import { CARD_COVER_SIZES, coverSrcSet, smallCover } from "../../content/videoAssets";
import { viewsLabel } from "../../content/format";

interface Props {
  video: Video;
  onSelect: (video: Video) => void;
  /** 正在播放器里的那一期 */
  playing?: boolean;
  /** 所在系列里最新的一期 */
  latest?: boolean;
}

export default function VideoCard({ video, onSelect, playing = false, latest = false }: Props) {
  const meta = [video.episode, video.duration, viewsLabel(video.views), playing ? "正在播放" : latest ? "最新" : ""].filter(
    Boolean
  );
  return (
    <button type="button" onClick={() => onSelect(video)} className="group block w-full text-left">
      <span
        className={`block aspect-video overflow-hidden rounded-md bg-neutral-100 ${
          playing ? "outline outline-2 outline-offset-2 outline-neutral-900" : ""
        }`}
      >
        <img
          src={smallCover(video)}
          srcSet={coverSrcSet(video)}
          sizes={CARD_COVER_SIZES}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </span>
      <span className="mt-2 block text-[15px] font-medium leading-snug text-neutral-900 group-hover:underline">
        {video.title}
      </span>
      {/* 每一项不在中间折行，只在“·”处换行 */}
      <span className="mt-1 block text-xs text-neutral-500">
        {meta.map((part, index) => (
          <Fragment key={index}>
            {index > 0 && " · "}
            <span className="whitespace-nowrap">{part}</span>
          </Fragment>
        ))}
      </span>
    </button>
  );
}
