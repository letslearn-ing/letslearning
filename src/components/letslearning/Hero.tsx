import { useContent } from "../../content/ContentContext";

export default function Hero() {
  const { videosData } = useContent();
  const { videos, profile } = videosData;
  const totalViews = videos.reduce((sum, video) => sum + video.views, 0);

  return (
    <section id="top" className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
      <p className="text-sm text-neutral-500">个人势 · B 站知识区 UP 主</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl">把复杂，讲清楚。</h1>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-600">
        编程知识 · 原理科普 · 实用工具。从递归到动态规划，从一条直线到梯度下降——从 0 开始，一步一步。
      </p>
      <p className="mt-5 text-sm text-neutral-500">
        {`${videos.length} 期原创视频 · ${profile.fansValue} ${profile.fansUnit} ${profile.fansLabel} · ${Math.round(
          totalViews / 10000
        )} 万+ 累计播放`}
      </p>
    </section>
  );
}
