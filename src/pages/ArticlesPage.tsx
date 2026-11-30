import { Link } from "react-router";
import DocsLayout from "../components/letslearning/DocsLayout";
import Seo from "../components/letslearning/Seo";
import { useContent } from "../content/ContentContext";

export default function ArticlesPage() {
  const { articlesData } = useContent();
  const { categories, articles } = articlesData;

  return (
    <DocsLayout>
      <Seo
        title="文章"
        description="LetsLearning 与视频配套的文字教程：从0开始的 C++ 算法课。"
        path="/articles/"
      />
      <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">全部文章</h1>
      <p className="mt-3 text-sm text-neutral-500">与视频配套的文字教程，共 {articles.length} 篇。</p>

      <div className="mt-10 space-y-10">
        {categories.map((category) => {
          const items = articles.filter((article) => article.category === category);
          if (!items.length) return null;
          return (
            <section key={category}>
              <h2 className="text-base font-semibold text-neutral-900">{category}</h2>
              <ul className="mt-2">
                {items.map((article) => (
                  <li key={article.slug}>
                    <Link to={`/articles/${article.slug}`} className="group block py-2">
                      <span className="block text-[15px] text-neutral-900 group-hover:underline">{article.title}</span>
                      <span className="mt-1 block text-sm text-neutral-500">
                        {article.excerpt} · {article.minutes} 分钟
                      </span>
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
