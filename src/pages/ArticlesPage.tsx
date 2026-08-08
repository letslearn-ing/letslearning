import { Link } from "react-router";
import { motion } from "framer-motion";
import DocsLayout from "../components/letslearning/DocsLayout";
import Seo from "../components/letslearning/Seo";
import { useContent } from "../content/ContentContext";

const EASE = [0.16, 1, 0.3, 1] as const;

const categoryTint: Record<string, string> = {
  "Python 基础": "#4c9bd6",
  "数据科学": "#5ac8fa",
  "C++ 算法": "#2997ff",
  "C++ 核心": "#8b88ff",
  "英语词汇": "#30d158",
};

const categoryGlyph: Record<string, string> = {
  "Python 基础": "Py",
  "数据科学": "DS",
  "C++ 算法": "C++",
  "C++ 核心": "cc",
  "英语词汇": "En",
};

export default function ArticlesPage() {
  const { articlesData } = useContent();
  const { categories, articles } = articlesData;

  return (
    <DocsLayout>
      <Seo
        title="文章与学习笔记"
        description="LetsLearning 的配套文字教程与学习笔记，涵盖 Python、数据科学、C++ 与英语词汇。"
        path="/articles/"
      />
      <motion.div
        initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 1, ease: EASE }}
      >
        <p className="text-[12px] font-semibold tracking-[0.22em] text-[#2997ff]">文章 · 笔记</p>
        <h1 className="headline-gradient mt-3 text-balance text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
          视频之外，落在纸面上。
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed t-50">
          与视频配套的文字教程与学习笔记。左侧选择系列，按顺序阅读；也可从这里挑一篇开始。
        </p>
      </motion.div>

      <div className="mt-12 flex flex-col gap-12">
        {categories.map((cat, ci) => {
          const items = articles.filter((a) => a.category === cat);
          const tint = categoryTint[cat] ?? "#5ac8fa";
          const glyph = categoryGlyph[cat] ?? cat.trim().slice(0, 2);
          return (
            <motion.section
              key={cat}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.1 + ci * 0.08 }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold"
                  style={{ background: `${tint}22`, color: tint }}
                >
                  {glyph}
                </span>
                <h2 className="text-[19px] font-semibold tracking-tight t-90">{cat}</h2>
                <span className="t-35 text-[12px] font-medium">{items.length} 篇</span>
                <span className="divider ml-2 h-px flex-1" />
              </div>

              <div className="mt-5 grid gap-3 xl:grid-cols-2">
                {items.map((a) => (
                  <Link key={a.slug} to={`/articles/${a.slug}`} className="group">
                    <motion.div
                      whileHover={{ y: -3, transition: { duration: 0.45, ease: EASE } }}
                      className="docs-card flex items-center gap-3 rounded-2xl p-4 sm:gap-4"
                    >
                      <span className="t-30 w-6 shrink-0 text-right text-[13px] font-semibold tabular-nums sm:w-7">
                        {String(a.order).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-[14.5px] font-semibold tracking-tight t-88 sm:text-[15px]">
                          {a.title}
                        </h3>
                        <p className="mt-1 line-clamp-1 text-[12px] t-45 sm:text-[12.5px]">{a.excerpt}</p>
                      </div>
                      <span className="t-30 shrink-0 text-[10.5px] font-medium sm:text-[11px]">{a.minutes} 分钟</span>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </motion.section>
          );
        })}
      </div>
    </DocsLayout>
  );
}
