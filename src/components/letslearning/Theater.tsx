import { motion, AnimatePresence } from "framer-motion";
import { useContent } from "../../content/ContentContext";
import type { Video } from "../../content/types";
import { coverSrcSet, smallCover } from "../../content/videoAssets";

const EASE = [0.16, 1, 0.3, 1] as const;

function fmtViews(n: number) {
  return n >= 10000 ? `${(n / 10000).toFixed(1)} 万` : `${n}`;
}

interface Props {
  current: Video;
  featured: Video[];
  active: boolean;
  onActivate: () => void;
  onSelect: (video: Video) => void;
}

export default function Theater({ current, featured, active, onActivate, onSelect }: Props) {
  const { videosData } = useContent();
  const seriesName = videosData.series.find((s) => s.id === current.series)?.name ?? "";

  return (
    <section id="watch" className="relative mx-auto max-w-6xl scroll-mt-28 px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1.1, ease: EASE }}
      >
        <p className="text-[13px] font-semibold tracking-[0.25em] text-[#2997ff]">现在观看</p>
        <h2 className="headline-gradient mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          不必跳转，就在这里看。
        </h2>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed t-50">
          全部视频已接入站内播放，点选任意一期即可开始。播放器由哔哩哔哩提供。
        </p>
      </motion.div>

      {/* Player */}
      <motion.div
        initial={{ opacity: 0, y: 60, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}
        className="glass-deep glass-sheen mt-12 rounded-[32px] p-3 sm:p-4"
      >
        <div className="player-frame relative aspect-video">
          <AnimatePresence mode="wait">
            {active ? (
              <motion.iframe
                key={current.bvid}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                src={`https://player.bilibili.com/player.html?bvid=${current.bvid}&autoplay=0&high_quality=1&danmaku=0`}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="fullscreen; picture-in-picture"
                allowFullScreen
                title={current.fullTitle}
              />
            ) : (
              <motion.button
                key={`cover-${current.bvid}`}
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                onClick={onActivate}
                className="group absolute inset-0 h-full w-full overflow-hidden text-white"
                aria-label={`播放视频：${current.fullTitle}`}
              >
                <img
                  src={smallCover(current)}
                  srcSet={coverSrcSet(current)}
                  sizes="(max-width: 1152px) calc(100vw - 72px), 1080px"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                />
                <span className="absolute inset-0 bg-black/35 transition-colors duration-500 group-hover:bg-black/25" />
                <span className="glass absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full sm:h-20 sm:w-20">
                  <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" aria-hidden>
                    <path d="M8 5.14v13.72c0 .9.98 1.45 1.74.97l11.02-6.86a1.15 1.15 0 0 0 0-1.94L9.74 4.17A1.14 1.14 0 0 0 8 5.14z" />
                  </svg>
                </span>
                <span className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[13px] font-semibold drop-shadow-md">
                  点击加载 B 站播放器
                </span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.bvid}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="flex flex-col gap-4 px-3 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 text-[12px] font-medium t-45">
                <span className="glass-chip rounded-full px-2.5 py-0.5 t-70">{seriesName}</span>
                <span>{current.episode}</span>
                <span className="h-3 w-px divider" />
                <span>{fmtViews(current.views)} 次观看</span>
                <span className="h-3 w-px divider" />
                <span>{current.duration}</span>
              </div>
              <h3 className="mt-2 truncate text-xl font-semibold tracking-tight t-95 sm:text-2xl">
                {current.title}
              </h3>
              <p className="mt-1 truncate text-[14px] t-45">{current.subtitle}</p>
            </div>
            <a
              href={`https://www.bilibili.com/video/${current.bvid}`}
              target="_blank"
              rel="noreferrer"
              className="glass-chip flex h-11 shrink-0 items-center gap-2 self-start rounded-full px-5 text-[13px] font-medium t-80 transition-all duration-500 hover-surface-2 active:scale-[0.97] sm:self-auto"
              style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
            >
              在 B 站打开
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="2.2" aria-hidden>
                <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Featured rail */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 1, ease: EASE, delay: 0.15 }}
        className="mt-12"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-[17px] font-semibold tracking-tight t-85">精选推荐</h3>
          <a
            href="#videos"
            className="text-[13px] font-medium text-[#2997ff] transition-colors duration-300 hover:text-[#6ec1ff]"
          >
            查看全部 →
          </a>
        </div>
        <div className="rail-mask -mx-6 overflow-x-auto px-6 pb-2 no-scrollbar">
          <div className="flex gap-5">
            {featured.map((v) => {
              const active = v.bvid === current.bvid;
              return (
                <button
                  key={v.bvid}
                  type="button"
                  onClick={() => onSelect(v)}
                  className="group w-[260px] shrink-0 text-left sm:w-[300px]"
                >
                  <div
                    className={`glass relative aspect-video overflow-hidden rounded-2xl transition-all duration-700 ${
                      active ? "ring-2 ring-[#2997ff]/80" : "ring-0 ring-transparent"
                    }`}
                    style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
                  >
                    <img
                      src={smallCover(v)}
                      srcSet={coverSrcSet(v)}
                      sizes="(max-width: 639px) 260px, 300px"
                      alt={v.title}
                      loading="lazy"
                      decoding="async"
                      className="cover-img h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
                    <span className="glass-chip absolute bottom-2.5 right-2.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium t-85">
                      {v.duration}
                    </span>
                    <span
                      className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
                        active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      <span className="glass flex h-12 w-12 items-center justify-center rounded-full">
                        {active ? (
                          <span className="flex items-end gap-[3px]" aria-hidden>
                            {[0, 1, 2].map((i) => (
                              <motion.span
                                key={i}
                                className="eq-bar w-[3px] rounded-full"
                                animate={{ height: ["6px", "16px", "6px"] }}
                                transition={{ duration: 1, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" }}
                              />
                            ))}
                          </span>
                        ) : (
                          <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-t" aria-hidden>
                            <path d="M8 5.14v13.72c0 .9.98 1.45 1.74.97l11.02-6.86a1.15 1.15 0 0 0 0-1.94L9.74 4.17A1.14 1.14 0 0 0 8 5.14z" />
                          </svg>
                        )}
                      </span>
                    </span>
                  </div>
                  <div className="mt-3 px-0.5">
                    <p className="text-[11px] font-medium t-40">
                      {v.episode} · {fmtViews(v.views)} 次观看
                    </p>
                    <p className="mt-1 line-clamp-1 text-[15px] font-semibold tracking-tight t-90">
                      {v.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
