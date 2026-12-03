import { Link, useNavigate } from "react-router";
import Seo from "../components/letslearning/Seo";
import { useContent } from "../content/ContentContext";
import { demoAsset, slowMoAlgo } from "../content/skill";
import type { Video } from "../content/types";
import { episodeNumber, formatCount, smallCover, totalDuration, totalViews } from "../content/videoAssets";

// 作者原来写在“关于”里的三条（第一条去掉了“第 0 期”：AI 原理课是从 01 开始的）
const principles = [
  { title: "从 0 开始", desc: "不预设任何基础，每个系列都从最基础的地方讲起，谁都能跟上。" },
  { title: "原理向", desc: "不只给代码和结论，更在意「为什么」——把推导过程一步步走完。" },
  { title: "讲清楚", desc: "一期只讲透一件事。递归、贪心、动态规划，都有自己的节奏。" },
];

// 视频块右下角叠成扇形的封面：从后往前，鼠标移上去稍微散开
const fan = [
  "left-0 top-20 -rotate-[8deg] group-hover:-translate-x-3 group-hover:-rotate-[11deg]",
  "left-12 top-12 -rotate-[3deg] group-hover:-translate-x-1 group-hover:-rotate-[4deg]",
  "left-24 top-5 rotate-[2deg] group-hover:translate-x-1 group-hover:rotate-[3deg]",
  "left-36 top-0 rotate-[7deg] group-hover:translate-x-3 group-hover:rotate-[10deg]",
];

const tile = "rounded-3xl p-7 transition-colors sm:p-8";

export default function Home() {
  const { videosData, articlesData } = useContent();
  const navigate = useNavigate();
  const { series, videos, featured, profile } = videosData;
  const { articles } = articlesData;
  // 文章暂时没有（作者 2026-12 在整理）：不显示文章块，“关于”占满一行
  const hasArticles = articles.length > 0;

  const activeSeries = series.filter((item) => videos.some((video) => video.series === item.id));
  const firstVideo = activeSeries.length ? videos.find((video) => video.series === activeSeries[0].id) : undefined;
  // 视频块里的数据：都从 videos.json 现算（同步脚本每次更新播放、点赞、粉丝数）
  const stats = [
    { label: "累计播放", ...totalViews(videos) },
    { label: profile.fansLabel, value: profile.fansValue, unit: profile.fansUnit },
    { label: "获赞", ...formatCount(videos.reduce((sum, video) => sum + video.likes, 0)) },
    { label: "总时长", ...totalDuration(videos) },
  ];

  // 封面用作者挑的“精选”前 4 期
  const stack = featured
    .map((id) => videos.find((video) => video.bvid === id))
    .filter((video): video is Video => Boolean(video))
    .slice(0, 4);

  return (
    <>
      <Seo
        title="LetsLearning · 把复杂，讲清楚"
        description="编程知识、原理科普与实用工具，从 0 开始，一步一步。"
        path="/"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "LetsLearning",
          url: "https://letslearn.ing/",
        }}
      />

      <section className="ll-container pt-16 sm:pt-28">
        <p className="text-sm font-medium text-stone-500">LetsLearning · B 站知识区 UP 主</p>
        <h1 className="mt-5 text-6xl font-semibold leading-[1.08] tracking-tight text-stone-900 sm:text-8xl wide:2xl:text-9xl">
          把复杂，
          <br />
          讲清楚。
        </h1>
        <p className="mt-8 max-w-xl text-pretty text-lg leading-relaxed text-stone-500 wide:2xl:max-w-2xl wide:2xl:text-xl">
          编程知识、原理科普与实用工具。没有速成，没有标题党，只把每个知识点讲到真正清楚为止。
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
          {firstVideo && (
            <button
              type="button"
              onClick={() => navigate("/videos", { state: { playBvid: firstVideo.bvid } })}
              className="inline-flex items-center gap-2 rounded-full bg-stone-900 py-3 pl-5 pr-6 text-sm font-medium text-white transition-colors hover:bg-stone-700"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
                <path d="M8 5.14v13.72c0 .9.98 1.45 1.74.97l11.02-6.86a1.15 1.15 0 0 0 0-1.94L9.74 4.17A1.14 1.14 0 0 0 8 5.14z" />
              </svg>
              从第 {episodeNumber(firstVideo.episode) || "1"} 期开始看
            </button>
          )}
          <Link
            to="/videos"
            className="text-sm font-medium text-stone-900 underline decoration-stone-300 underline-offset-[6px] transition-colors hover:decoration-stone-900"
          >
            浏览全部视频 →
          </Link>
        </div>
      </section>

      <section aria-label="栏目" className="ll-container mt-20 sm:mt-32">
        <div className="grid gap-4 md:grid-cols-3">
          {/* 视频：大数字 + 精选封面叠成扇形 */}
          <Link
            to="/videos"
            className={`group relative overflow-hidden bg-stone-100 hover:bg-stone-200/70 sm:min-h-[22rem] md:col-span-2 ${tile}`}
          >
            <p className="text-sm font-medium text-stone-500">视频</p>
            <p className="mt-4 text-stone-900">
              <span className="text-7xl font-light tabular-nums tracking-tight">{videos.length}</span>
              <span className="ml-2 text-lg">期</span>
            </p>
            <dl className="mt-7 grid max-w-[16rem] grid-cols-2 gap-x-8 gap-y-5">
              {stats.map((stat) => (
                // 数字在上、说明在下：dt 写在前面（HTML 要求），用 flex-col-reverse 倒过来显示
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-xs text-stone-500">{stat.label}</dt>
                  <dd className="text-stone-900">
                    <span className="text-3xl font-light tabular-nums tracking-tight">{stat.value}</span>
                    {stat.unit && <span className="ml-1 text-xs text-stone-500">{stat.unit}</span>}
                  </dd>
                </div>
              ))}
            </dl>
            <span className="mt-8 inline-block text-sm font-medium text-stone-900 group-hover:underline">去看视频 →</span>

            {/* 宽屏：封面叠成扇形放在右边；窄一些的屏幕放不下，改成数据下面横排三张 */}
            <div aria-hidden className="pointer-events-none absolute bottom-[-2.5rem] right-1 hidden h-60 w-[22rem] lg:block">
              {stack.map((video, index) => (
                <img
                  key={video.bvid}
                  src={smallCover(video)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={`absolute aspect-video w-52 rounded-xl object-cover shadow-[0_12px_30px_-12px_rgba(0,0,0,0.45)] ring-1 ring-black/5 transition-transform duration-500 ease-out ${fan[index]}`}
                />
              ))}
            </div>
            <div aria-hidden className="mt-8 flex lg:hidden">
              {stack.slice(0, 3).map((video, index) => (
                <img
                  key={video.bvid}
                  src={smallCover(video)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={`aspect-video w-32 rounded-lg object-cover shadow-md ring-2 ring-stone-100 ${index > 0 ? "-ml-10" : ""}`}
                />
              ))}
            </div>
          </Link>

          {/* 文章：篇数 + 篇目 */}
          {hasArticles && (
            <Link to="/articles" className={`group flex flex-col bg-stone-100 hover:bg-stone-200/70 ${tile}`}>
              <p className="text-sm font-medium text-stone-500">文章</p>
              <p className="mt-4 text-stone-900">
                <span className="text-7xl font-light tabular-nums tracking-tight">{articles.length}</span>
                <span className="ml-2 text-lg">篇</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-stone-500">与视频配套的文字教程</p>
              <ul className="mt-6 space-y-1.5 text-sm text-stone-700">
                {articles.slice(0, 3).map((article) => (
                  <li key={article.slug} className="truncate">
                    {article.title}
                  </li>
                ))}
              </ul>
              <span className="mt-auto pt-8 text-sm font-medium text-stone-900 group-hover:underline">去读文章 →</span>
            </Link>
          )}

          {/* Skill：slow-mo-algo，样例里的一帧当缩略图 */}
          <Link to="/skill" className={`group flex flex-col bg-stone-100 hover:bg-stone-200/70 ${tile}`}>
            <p className="text-sm font-medium text-stone-500">Skill</p>
            <p className="mt-4 text-3xl font-semibold tracking-tight text-stone-900">{slowMoAlgo.name}</p>
            <p className="mt-3 text-sm leading-relaxed text-stone-500">把一道算法题，做成按空格一步一步演示的讲解网页。</p>
            <img
              src={demoAsset(slowMoAlgo.demos[0].id, "jpg")}
              alt=""
              loading="lazy"
              decoding="async"
              className="mt-6 aspect-video w-full rounded-xl object-cover shadow-[0_12px_30px_-14px_rgba(0,0,0,0.45)] ring-1 ring-black/5"
            />
            <span className="mt-auto pt-6 text-sm font-medium text-stone-900 group-hover:underline">去看看 →</span>
          </Link>

          {/* 关于：黑底，三条原则 */}
          <div className={`bg-stone-900 text-white ${hasArticles ? "md:col-span-2" : "md:col-span-3"} ${tile}`}>
            <p className="text-sm font-medium text-stone-400">关于</p>
            <ol className="mt-6 grid gap-7 sm:grid-cols-3">
              {principles.map((principle, index) => (
                <li key={principle.title}>
                  <span className="text-3xl font-light tabular-nums text-stone-500">0{index + 1}</span>
                  <h3 className="mt-3 text-base font-medium">{principle.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-400">{principle.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
