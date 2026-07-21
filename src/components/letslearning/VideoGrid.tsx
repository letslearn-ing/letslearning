import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useContent } from "../../content/ContentContext";
import type { Video } from "../../content/types";

const EASE = [0.16, 1, 0.3, 1] as const;

type Filter = string;

function fmtViews(n: number) {
  return n >= 10000 ? `${(n / 10000).toFixed(1)} 万` : `${n}`;
}

interface Props {
  filter: Filter;
  onFilter: (f: Filter) => void;
  onSelect: (v: Video) => void;
}

export default function VideoGrid({ filter, onFilter, onSelect }: Props) {
  const { videosData } = useContent();
  const { series, videos } = videosData;

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: "全部" },
    ...series.map((s) => ({ id: s.id, label: s.name.replace("从0开始的 ", "") })),
  ];

  const list = useMemo(
    () =>
      (filter === "all" ? videos : videos.filter((v) => v.series === filter)).slice(),
    [filter, videos]
  );

  // 每个系列期数最大的一期 → “最新”徽标
  const latestBvids = useMemo(() => {
    const bySeries = new Map<string, { bvid: string; ep: number }>();
    for (const v of videos) {
      const m = v.episode.match(/(\d+)/);
      const ep = m ? parseInt(m[1], 10) : 0;
      const cur = bySeries.get(v.series);
      if (!cur || ep > cur.ep) bySeries.set(v.series, { bvid: v.bvid, ep });
    }
    return new Set([...bySeries.values()].map((x) => x.bvid));
  }, [videos]);

  return (
    <section id="videos" className="relative mx-auto max-w-6xl scroll-mt-28 px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1.1, ease: EASE }}
        className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <p className="text-[13px] font-semibold tracking-[0.25em] text-[#2997ff]">全部视频</p>
          <h2 className="headline-gradient mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            一期一期，慢慢来。
          </h2>
        </div>

        {/* segmented control */}
        <div className="glass glass-sheen flex w-fit rounded-full p-1">
          {tabs.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onFilter(t.id)}
                className={`relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-500 ${
                  active ? "t-100" : "t-50 hover-t-85"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="seg-pill"
                    className="absolute inset-0 rounded-full surface-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                    transition={{ type: "spring", stiffness: 350, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      <motion.div layout className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((v, i) => (
            <motion.article
              layout
              key={v.bvid}
              initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.96, filter: "blur(6px)" }}
              transition={{ duration: 0.7, ease: EASE, delay: Math.min(i * 0.04, 0.4) }}
              className="group cursor-pointer"
              onClick={() => onSelect(v)}
            >
              <div className="glass relative aspect-video overflow-hidden rounded-3xl">
                <img
                  src={v.cover}
                  alt={v.title}
                  loading="lazy"
                  className="cover-img h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />
                <span className="glass-chip absolute left-3 top-3 rounded-md px-2 py-0.5 text-[11px] font-medium t-85">
                  {v.episode}
                </span>
                {latestBvids.has(v.bvid) && (
                  <span className="absolute right-3 top-3 flex items-center gap-1 rounded-md bg-gradient-to-r from-[#2997ff] to-[#7d7aff] px-2 py-0.5 text-[10.5px] font-semibold text-white shadow-[0_4px_14px_-2px_rgba(41,151,255,0.6)]">
                    最新
                  </span>
                )}
                <span className="glass-chip absolute bottom-3 right-3 rounded-md px-1.5 py-0.5 text-[11px] font-medium t-85">
                  {v.duration}
                </span>
                <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <span className="glass flex h-14 w-14 items-center justify-center rounded-full">
                    <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-t" aria-hidden>
                      <path d="M8 5.14v13.72c0 .9.98 1.45 1.74.97l11.02-6.86a1.15 1.15 0 0 0 0-1.94L9.74 4.17A1.14 1.14 0 0 0 8 5.14z" />
                    </svg>
                  </span>
                </span>
              </div>
              <div className="mt-4 px-1">
                <p className="text-[12px] font-medium t-40">
                  {fmtViews(v.views)} 次观看 · {v.likes >= 1000 ? `${(v.likes / 1000).toFixed(1)}k` : v.likes} 点赞
                </p>
                <h3 className="mt-1.5 line-clamp-1 text-[17px] font-semibold tracking-tight t-90 transition-colors duration-500 group-hover-t">
                  {v.title}
                </h3>
                <p className="mt-1 line-clamp-1 text-[13px] t-45">{v.subtitle}</p>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
