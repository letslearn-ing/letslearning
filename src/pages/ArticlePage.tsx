import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useParams } from "react-router";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import DocsLayout from "../components/letslearning/DocsLayout";
import { useContent, loadArticleMarkdown } from "../content/ContentContext";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function ArticlePage() {
  const { slug } = useParams();
  const { articlesData } = useContent();
  const { articles } = articlesData;

  const index = articles.findIndex((a) => a.slug === slug);
  const article = articles[index];

  const [body, setBody] = useState<string | null>(null);
  const [bodyError, setBodyError] = useState(false);
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);

  // 阅读进度（整页滚动驱动）
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [slug]);

  // 图片放大时：Esc 关闭 + 锁定背景滚动
  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(null);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [zoom]);

  // 按需加载该篇 markdown 正文
  useEffect(() => {
    if (!article) return;
    let alive = true;
    setBody(null);
    setBodyError(false);
    loadArticleMarkdown(article.slug, article.file)
      .then((text) => {
        if (alive) setBody(text);
      })
      .catch(() => {
        if (alive) setBodyError(true);
      });
    return () => {
      alive = false;
    };
  }, [article]);

  if (!article) {
    return (
      <DocsLayout>
        <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
          <h1 className="headline-gradient text-4xl font-semibold tracking-tight">文章不存在</h1>
          <p className="mt-4 t-50">这篇文章可能已被移动或删除。</p>
          <Link
            to="/articles"
            className="glass-chip mt-8 flex h-11 items-center rounded-full px-6 text-[14px] font-medium t-85 transition-transform duration-500 hover:scale-[1.03] active:scale-[0.97]"
          >
            返回文档目录
          </Link>
        </div>
      </DocsLayout>
    );
  }

  // 同系列内的上一篇 / 下一篇（保持文档顺序）
  const siblings = articles.filter((a) => a.category === article.category);
  const sibIndex = siblings.findIndex((a) => a.slug === article.slug);
  const prev = sibIndex > 0 ? siblings[sibIndex - 1] : null;
  const next = sibIndex < siblings.length - 1 ? siblings[sibIndex + 1] : null;

  // 正文中首个与标题相同的 H1 移除，避免与页头标题重复
  const content = (body ?? "").replace(/^#\s+.+\n+/, "");

  return (
    <DocsLayout activeSlug={article.slug}>
      {/* 阅读进度条 */}
      <motion.div
        className="reading-progress fixed inset-x-0 top-0 z-[60] h-[2.5px] origin-left"
        style={{ scaleX: progress }}
        aria-hidden
      />
      <motion.div
        key={article.slug}
        initial={{ opacity: 0, y: 22, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        {/* 面包屑 */}
        <nav className="flex items-center gap-2 text-[12.5px] font-medium t-40">
          <Link to="/articles" className="hover-t transition-colors duration-300">文档</Link>
          <svg viewBox="0 0 24 24" className="h-3 w-3 fill-none stroke-current" strokeWidth="2.4" aria-hidden>
            <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{article.category}</span>
          <svg viewBox="0 0 24 24" className="h-3 w-3 fill-none stroke-current" strokeWidth="2.4" aria-hidden>
            <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="t-70 truncate">第 {String(article.order).padStart(2, "0")} 篇</span>
        </nav>

        <h1 className="headline-gradient mt-5 text-balance text-[27px] font-semibold leading-tight tracking-tight sm:text-[32px] lg:text-[36px]">
          {article.title}
        </h1>
        <div className="mt-4 flex items-center gap-3 text-[12.5px] font-medium t-40">
          <span className="glass-chip rounded-full px-3 py-1 t-70">{article.category}</span>
          <span>约 {article.minutes} 分钟读完</span>
        </div>

        {body === null && !bodyError ? (
          <div className="mt-16 flex items-center gap-3 t-40">
            <motion.span
              className="h-2 w-2 rounded-full bg-[#2997ff]"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
            <span className="text-[13px]">正在加载正文…</span>
          </div>
        ) : bodyError ? (
          <p className="mt-16 t-50 text-[14px]">正文加载失败，请刷新重试。</p>
        ) : (
          <div className="md-body mt-10">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                img: (props) => (
                  // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
                  <img
                    {...props}
                    src={props.src ?? ""}
                    alt={props.alt ?? ""}
                    onClick={() => setZoom({ src: String(props.src ?? ""), alt: props.alt ?? "" })}
                    className="md-zoom"
                  />
                ),
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        )}

        {/* 同系列上一篇 / 下一篇 */}
        <nav className="mt-16 grid gap-4 border-t border-soft pt-8 sm:grid-cols-2">
          {prev ? (
            <Link to={`/articles/${prev.slug}`} className="group">
              <div className="docs-card flex h-full flex-col rounded-2xl p-5 transition-transform duration-500 group-hover:-translate-y-1" style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}>
                <span className="t-40 flex items-center gap-1.5 text-[12px] font-medium">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="2.2" aria-hidden>
                    <path d="M19 12H5M11 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  上一篇 · 第 {String(prev.order).padStart(2, "0")} 篇
                </span>
                <span className="mt-2 line-clamp-1 text-[15px] font-semibold tracking-tight t-85">{prev.title}</span>
              </div>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next && (
            <Link to={`/articles/${next.slug}`} className="group">
              <div className="docs-card flex h-full flex-col items-end rounded-2xl p-5 text-right transition-transform duration-500 group-hover:-translate-y-1" style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}>
                <span className="t-40 flex items-center gap-1.5 text-[12px] font-medium">
                  下一篇 · 第 {String(next.order).padStart(2, "0")} 篇
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="2.2" aria-hidden>
                    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="mt-2 line-clamp-1 text-[15px] font-semibold tracking-tight t-85">{next.title}</span>
              </div>
            </Link>
          )}
        </nav>
      </motion.div>

      {/* 图片放大查看 */}
      {createPortal(
        <AnimatePresence>
          {zoom && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[80] flex items-center justify-center p-6"
              onClick={() => setZoom(null)}
              role="dialog"
              aria-label="查看大图"
            >
              <div
                className="absolute inset-0"
                style={{
                  background: "rgb(var(--ink) / 0.82)",
                  backdropFilter: "blur(18px)",
                  WebkitBackdropFilter: "blur(18px)",
                }}
              />
              <motion.img
                src={zoom.src}
                alt={zoom.alt}
                initial={{ scale: 0.92, y: 18 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 12 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="relative max-h-[86vh] max-w-[92vw] cursor-zoom-out rounded-2xl object-contain shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]"
              />
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </DocsLayout>
  );
}
