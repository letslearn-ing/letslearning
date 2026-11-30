import { useMemo } from "react";
import { useContent } from "../../content/ContentContext";
import type { Video } from "../../content/types";

interface Props {
  onPlay: (video: Video) => void;
}

/** 期号：“第 00 期”“AI 原理课 · 01”取末尾的数字；没有数字的（如“AI 实践”）返回空。 */
function episodeNumber(episode: string): string {
  return episode.match(/(\d+)\s*期?\s*$/)?.[1] ?? "";
}

/** 首页的视频目录：按系列分组，每期一行（期号、标题、时长），点一行在站内播放。 */
export default function VideoList({ onPlay }: Props) {
  const { videosData } = useContent();
  const { series, videos } = videosData;

  const groups = useMemo(
    () =>
      series
        .map((item) => ({ series: item, list: videos.filter((video) => video.series === item.id) }))
        .filter((group) => group.list.length > 0),
    [series, videos]
  );

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      {groups.map(({ series: item, list }) => (
        <section key={item.id} id={`series-${item.id}`} className="mt-16 max-w-2xl" aria-labelledby={`series-title-${item.id}`}>
          <h2 id={`series-title-${item.id}`} className="text-lg font-semibold text-neutral-900">
            {item.name}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-neutral-500">{item.desc}</p>
          <ol className="mt-4">
            {list.map((video) => (
              <li key={video.bvid}>
                <button
                  type="button"
                  onClick={() => onPlay(video)}
                  className="group flex w-full items-baseline gap-4 py-2 text-left"
                >
                  <span className="w-6 shrink-0 text-sm tabular-nums text-neutral-400">
                    {episodeNumber(video.episode) || "—"}
                  </span>
                  <span className="min-w-0 flex-1 text-[15px] text-neutral-900 group-hover:underline">{video.title}</span>
                  <span className="shrink-0 text-sm tabular-nums text-neutral-400">{video.duration}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
