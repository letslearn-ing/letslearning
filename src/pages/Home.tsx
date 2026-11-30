import { Link } from "react-router";
import Seo from "../components/letslearning/Seo";
import { useContent } from "../content/ContentContext";

/** 首页：一句话说清楚这是哪里，下面是三个栏目的入口。 */
export default function Home() {
  const { videosData, articlesData } = useContent();
  const { series, videos } = videosData;
  const seriesNames = series.filter((item) => videos.some((video) => video.series === item.id)).map((item) => item.name);

  const sections = [
    { to: "/videos", name: "视频", desc: seriesNames.join("、"), meta: `${videos.length} 期` },
    { to: "/articles", name: "文章", desc: "与视频配套的文字教程", meta: `${articlesData.articles.length} 篇` },
    { to: "/skill", name: "Skill", desc: "准备中", meta: "" },
  ];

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
      <section className="mx-auto max-w-5xl px-4 pt-20 sm:px-6 sm:pt-32">
        <h1 className="text-5xl font-semibold leading-tight tracking-tight text-neutral-900 sm:text-6xl">
          把复杂，
          <br className="sm:hidden" />
          讲清楚。
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-500">
          LetsLearning 是 B 站知识区的个人势账号，内容围绕编程知识、原理向科普与实用工具。没有速成，没有标题党，只有一件事：把每个知识点，讲到真正清楚为止。
        </p>
      </section>

      <nav aria-label="栏目" className="mx-auto mt-16 max-w-5xl px-4 sm:mt-24 sm:px-6">
        <ul className="max-w-2xl">
          {sections.map((section) => (
            <li key={section.to}>
              <Link to={section.to} className="group flex items-baseline gap-4 py-4 sm:gap-6">
                <span className="w-14 shrink-0 text-lg font-semibold text-neutral-900 group-hover:underline sm:w-16">
                  {section.name}
                </span>
                <span className="min-w-0 flex-1 text-neutral-500">{section.desc}</span>
                {section.meta && <span className="shrink-0 text-sm tabular-nums text-neutral-400">{section.meta}</span>}
                <span aria-hidden className="shrink-0 text-neutral-300 group-hover:text-neutral-900">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
