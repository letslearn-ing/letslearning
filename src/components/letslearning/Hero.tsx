import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useContent } from "../../content/ContentContext";

const EASE = [0.16, 1, 0.3, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 36, filter: "blur(10px)" },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1.2, ease: EASE, delay: 0.35 + i * 0.12 },
  }),
};

export default function Hero() {
  const { videosData } = useContent();
  const totalViews = videosData.videos.reduce((s, v) => s + v.views, 0);
  const stats = [
    { value: `${videosData.videos.length}`, unit: "期", label: "原创视频" },
    { value: videosData.profile.fansValue, unit: videosData.profile.fansUnit, label: videosData.profile.fansLabel },
    { value: `${Math.round(totalViews / 10000)}`, unit: "万+", label: "累计播放" },
  ];

  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);

  return (
    <section
      id="top"
      ref={ref}
      className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 pt-24 pb-16"
    >
      <motion.div style={{ y, opacity, scale }} className="flex max-w-4xl flex-col items-center text-center">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0}
          className="glass-chip mb-8 flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-medium t-70"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#2997ff] shadow-[0_0_10px_rgba(41,151,255,0.9)]" />
          个人势 · B 站知识区 UP 主
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={1}
          className="headline-gradient text-balance text-[clamp(3rem,9vw,6.5rem)] font-semibold leading-[1.04] tracking-[-0.03em]"
        >
          把复杂，
          <br />
          <span className="accent-gradient">讲清楚。</span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={2}
          className="mt-7 max-w-xl text-balance text-[17px] leading-relaxed t-55"
        >
          编程知识 · 原理科普 · 实用工具。
          <br className="hidden sm:block" />
          从递归到动态规划，从一条直线到梯度下降——从 0 开始，一步一步。
        </motion.p>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={3}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#watch"
            className="btn-primary group flex h-12 items-center gap-2 rounded-full bg-[#2997ff] px-7 text-[15px] font-semibold text-white shadow-[0_8px_30px_-6px_rgba(41,151,255,0.55)] transition-all duration-500 hover:bg-[#3ba2ff] hover:shadow-[0_10px_40px_-4px_rgba(41,151,255,0.7)] active:scale-[0.97]"
            style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
              <path d="M8 5.14v13.72c0 .9.98 1.45 1.74.97l11.02-6.86a1.15 1.15 0 0 0 0-1.94L9.74 4.17A1.14 1.14 0 0 0 8 5.14z" />
            </svg>
            开始观看
          </a>
          <a
            href="#videos"
            className="glass-chip flex h-12 items-center rounded-full px-7 text-[15px] font-medium t-85 transition-all duration-500 hover-surface-2 active:scale-[0.97]"
            style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
          >
            浏览全部视频
          </a>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={4}
          className="mt-16 flex items-center gap-10 sm:gap-14"
        >
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col items-center">
              <div className="text-[28px] font-semibold tracking-tight t-90">
                {s.value}
                <span className="ml-0.5 text-[15px] font-medium t-45">{s.unit}</span>
              </div>
              <div className="mt-1 text-[12px] font-medium tracking-wide t-40">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="absolute bottom-8 flex flex-col items-center gap-2 t-30"
      >
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="text-[11px] font-medium tracking-[0.2em]"
        >
          向下滚动
        </motion.span>
        <motion.div
          animate={{ y: [0, 6, 0], opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="h-8 w-px cue-line"
        />
      </motion.div>
    </section>
  );
}
