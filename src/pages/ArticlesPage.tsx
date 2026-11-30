import { Link } from "react-router";
import DocsLayout from "../components/letslearning/DocsLayout";
import Seo from "../components/letslearning/Seo";
import { useContent } from "../content/ContentContext";

export default function ArticlesPage() {
  const { articlesData } = useContent();
  const { categories, articles } = articlesData;

  return (
    <DocsLayout>
      <Seo title="文章" description="LetsLearning 与视频配套的文字教程：从0开始的 C++ 算法课。" path="/articles/" />
      <p className="text-sm font-medium text-stone-500">文章</p>
      {/* 原网站文章页的标题 */}
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">视频之外，落在纸面上。</h1>
      <p className="mt-4 text-base leading-relaxed text-stone-500">与视频配套的文字教程，共 {articles.length} 篇。</p>

      <div className="mt-12 space-y-12">
        {categories.map((category) => {
          const items = articles.filter((article) => article.category === category);
          if (!items.length) return null;
          return (
            <section key={category}>
              <h2 className="text-xs font-medium tracking-[0.2em] text-stone-400">{category}</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {items.map((article) => (
                  <li key={article.slug}>
                    <Link
                      to={`/articles/${article.slug}`}
                      className="group flex h-full flex-col rounded-2xl bg-stone-100 p-6 transition-colors hover:bg-stone-200/70"
                    >
                      <span className="text-4xl font-light tabular-nums leading-none text-stone-300 transition-colors group-hover:text-stone-900">
                        {String(article.order).padStart(2, "0")}
                      </span>
                      <span className="mt-5 text-lg font-medium leading-snug text-stone-900 group-hover:underline">
                        {article.title}
                      </span>
                      <span className="mt-2 text-sm leading-relaxed text-stone-500">{article.excerpt}</span>
                      <span className="mt-auto pt-6 text-xs text-stone-400">约 {article.minutes} 分钟读完</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </DocsLayout>
  );
}
