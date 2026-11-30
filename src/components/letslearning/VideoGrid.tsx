import { useMemo } from "react";
import { useContent } from "../../content/ContentContext";
import type { Video } from "../../content/types";
import VideoCard from "./VideoCard";

interface Props {
  onSelect: (video: Video) => void;
  /** 播放器里正在播的那一期（没点开播放器时为空） */
  playingBvid: string | null;
}

/** 全部视频：按系列分组，每组上面写系列名、简介和期数。 */
export default function VideoGrid({ onSelect, playingBvid }: Props) {
  const { videosData } = useContent();
  const { series, videos } = videosData;

  const groups = useMemo(
    () =>
      series
        .map((item) => {
          const list = videos.filter((video) => video.series === item.id);
          const views = list.reduce((sum, video) => sum + video.views, 0);
          return { series: item, list, views };
        })
        .filter((group) => group.list.length > 0),
    [series, videos]
  );

  return (
    <section id="videos" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-20 sm:px-6">
      <h2 className="text-xl font-semibold text-neutral-900">全部视频</h2>
      {groups.length > 1 && (
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-500">
          {groups.map((group) => (
            <a
              key={group.series.id}
              href={`#series-${group.series.id}`}
              className="underline decoration-neutral-300 underline-offset-4 hover:text-neutral-900 hover:decoration-neutral-900"
            >
              {group.series.name}
            </a>
          ))}
        </p>
      )}

      {groups.map((group) => (
        <div key={group.series.id} id={`series-${group.series.id}`} className="mt-10 scroll-mt-20">
          <h3 className="text-base font-semibold text-neutral-900">{group.series.name}</h3>
          <p className="mt-1 text-sm leading-relaxed text-neutral-500">
            {group.series.desc} {group.list.length} 期 · {Math.round(group.views / 10000)} 万播放
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3">
            {group.list.map((video, index) => (
              <li key={video.bvid}>
                <VideoCard
                  video={video}
                  onSelect={onSelect}
                  playing={video.bvid === playingBvid}
                  latest={index === group.list.length - 1}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
