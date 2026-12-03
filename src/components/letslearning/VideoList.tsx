import { useMemo } from "react";
import { useContent } from "../../content/ContentContext";
import type { Video } from "../../content/types";
import { totalDuration, totalViews } from "../../content/videoAssets";
import EpisodeCard from "./EpisodeCard";

interface Props {
  onPlay: (video: Video) => void;
}

/** 视频页：每个系列左边是系列信息（宽屏时固定不动），右边是封面卡片。 */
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
    <div className="ll-container">
      {groups.map(({ series: item, list }, index) => {
        const duration = totalDuration(list);
        const views = totalViews(list);
        const stats = [
          { label: "期数", value: String(list.length), unit: "期" },
          { label: "时长", value: duration.value, unit: duration.unit },
          { label: "播放", value: views.value, unit: views.unit },
        ];
        // 期数多的系列，第一期占两格
        const largeFirst = list.length >= 3;

        return (
          <section
            key={item.id}
            id={`series-${item.id}`}
            className="mt-24 grid gap-10 first:mt-16 lg:grid-cols-[15rem_1fr] lg:gap-16"
            aria-labelledby={`series-title-${item.id}`}
          >
            <div className="lg:sticky lg:top-8 lg:self-start">
              <p className="text-xs font-medium tabular-nums tracking-[0.2em] text-stone-400">
                系列 {String(index + 1).padStart(2, "0")}
              </p>
              <h2 id={`series-title-${item.id}`} className="mt-3 text-2xl font-semibold tracking-tight text-stone-900">
                {item.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone-500">{item.desc}</p>
              <dl className="mt-8 grid grid-cols-3 gap-4 lg:grid-cols-1 lg:gap-6">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <dt className="text-xs text-stone-400">{stat.label}</dt>
                    <dd className="mt-1 text-stone-900">
                      <span className="text-4xl font-light tabular-nums tracking-tight">{stat.value}</span>
                      <span className="ml-1 text-sm text-stone-500">{stat.unit}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 wide:xl:grid-cols-3 wide:min-[1800px]:grid-cols-4">
              {list.map((video, position) => (
                <li key={video.bvid} className={position === 0 && largeFirst ? "sm:col-span-2 wide:xl:row-span-2" : ""}>
                  <EpisodeCard video={video} onPlay={onPlay} first={position === 0} large={position === 0 && largeFirst} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
