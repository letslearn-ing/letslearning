import { motion } from "framer-motion";
import { useContent } from "../../content/ContentContext";

const EASE = [0.16, 1, 0.3, 1] as const;

const seriesVisual: Record<string, { glyph: string; tint: string; glow: string }> = {
  cpp: {
    glyph: "C++",
    tint: "from-[#2997ff]/25 to-[#2997ff]/5",
    glow: "rgba(41,151,255,0.35)",
  },
  ai: {
    glyph: "AI",
    tint: "from-[#7d7aff]/25 to-[#7d7aff]/5",
    glow: "rgba(125,122,255,0.35)",
  },
};

const fallbackVisual = {
  glyph: "·",
  tint: "from-[#5ac8fa]/25 to-[#5ac8fa]/5",
  glow: "rgba(90,200,250,0.3)",
};

interface Props {
  onBrowse: (id: string) => void;
}

export default function SeriesSection({ onBrowse }: Props) {
  const { videosData } = useContent();
  const { series, videos } = videosData;

  return (
    <section id="series" className="relative mx-auto max-w-6xl scroll-mt-28 px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1.1, ease: EASE }}
      >
        <p className="text-[13px] font-semibold tracking-[0.25em] text-[#2997ff]">系列视频</p>
        <h2 className="headline-gradient mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          {series.length} 个从 0 开始的系列。
        </h2>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed t-50">
          每个系列都从第 0 期讲起，不预设任何基础。
        </p>
      </motion.div>

      <div className={`mt-12 grid gap-6 ${series.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {series.map((s, i) => {
          const seriesVideos = videos.filter((video) => video.series === s.id);
          const count = seriesVideos.length;
          const views = seriesVideos.reduce((sum, video) => sum + video.views, 0);
          const vis = seriesVisual[s.id] ?? fallbackVisual;
          return (
            <motion.button
              key={s.id}
              type="button"
              onClick={() => onBrowse(s.id)}
              initial={{ opacity: 0, y: 50, filter: "blur(8px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 1, ease: EASE, delay: i * 0.12 }}
              whileHover={{ y: -8, transition: { duration: 0.5, ease: EASE } }}
              className="glass glass-sheen group flex flex-col rounded-[28px] p-7 text-left"
            >
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${vis.tint} text-[19px] font-bold tracking-tight t-90`}
                style={{ boxShadow: `0 0 40px -6px ${vis.glow}, inset 0 1px 0 rgba(255,255,255,0.2)` }}
              >
                {vis.glyph}
              </div>
              <h3 className="mt-6 text-[22px] font-semibold tracking-tight t-95">{s.name}</h3>
              <p className="mt-2.5 flex-1 text-[14px] leading-relaxed t-50">{s.desc}</p>
              <div className="mt-6 flex items-center justify-between border-t border-soft pt-5">
                <span className="text-[12px] font-medium t-40">
                  {count} 期 · {(views / 10000).toFixed(0)} 万播放
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full surface-1 t-70 transition-all duration-500 group-hover:bg-[#0878d1] group-hover:text-white">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" aria-hidden>
                    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
