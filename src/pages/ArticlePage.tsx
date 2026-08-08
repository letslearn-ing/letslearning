import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useParams } from "react-router";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import ReactMarkdown from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import Comments from "../components/letslearning/Comments";
import DocsLayout from "../components/letslearning/DocsLayout";
import Seo from "../components/letslearning/Seo";
import { useContent } from "../content/ContentContext";
import { loadArticleMarkdown } from "../content/loaders";
import { useDialog } from "../hooks/useDialog";

const EASE = [0.16, 1, 0.3, 1] as const;

interface BodyState {
  slug: string;
  body: string | null;
  error: boolean;
}

export default function ArticlePage() {
  const { slug } = useParams();
  const { articlesData, site } = useContent();
  const { articles } = articlesData;
  const article = articles.find((item) => item.slug === slug);

  const [bodyState, setBodyState] = useState<BodyState>({ slug: "", body: null, error: false });
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);
  const zoomDialogRef = useRef<HTMLDivElement>(null);
  const zoomCloseRef = useRef<HTMLButtonElement>(null);
  const closeZoom = useCallback(() => setZoom(null), []);

  useDialog({
    open: Boolean(zoom),
    onClose: closeZoom,
    containerRef: zoomDialogRef,
    initialFocusRef: zoomCloseRef,
  });

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [slug]);

  useEffect(() => {
    if (!article) return;
    let active = true;

    loadArticleMarkdown(article.slug, article.file)
      .then((body) => {
        if (active) setBodyState({ slug: article.slug, body, error: false });
      })
      .catch(() => {
        if (active) setBodyState({ slug: article.slug, body: null, error: true });
      });

    return () => {
      active = false;
    };
  }, [article]);

  const jsonLd = useMemo(
    () =>
      article
        ? {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            description: article.excerpt,
            articleSection: article.category,
            inLanguage: "zh-CN",
            timeRequired: `PT${article.minutes}M`,
            mainEntityOfPage: `https://letslearn.ing/articles/${article.slug}/`,
          }
        : undefined,
    [article]
  );

  if (!article) {
    return (
      <DocsLayout>
        <Seo
          title="文章不存在"
          description="这篇文章可能已被移动或删除。"
          path={`/articles/${slug ?? ""}`}
          noIndex
        />
        <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
          <h1 className="headline-gradient text-4xl font-semibold tracking-tight">文章不存在</h1>
          <p className="mt-4 t-60">这篇文章可能已被移动或删除。</p>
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

  const body = bodyState.slug === article.slug ? bodyState.body : null;
  const bodyError = bodyState.slug === article.slug && bodyState.error;
  const siblings = articles.filter((item) => item.category === article.category);
  const siblingIndex = siblings.findIndex((item) => item.slug === article.slug);
  const previous = siblingIndex > 0 ? siblings[siblingIndex - 1] : null;
  const next = siblingIndex < siblings.length - 1 ? siblings[siblingIndex + 1] : null;
  const content = (body ?? "").replace(/^\uFEFF?#\s+.+\r?\n+/, "");
  const fallbackAlt = `${article.title}中的说明图片`;

  const openImage = (src: string, alt: string) => setZoom({ src, alt });

  return (
    <DocsLayout activeSlug={article.slug}>
      <Seo
        title={article.title}
        description={article.excerpt}
        path={`/articles/${article.slug}/`}
        type="article"
        jsonLd={jsonLd}
      />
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
        <nav aria-label="面包屑" className="flex items-center gap-2 text-[12.5px] font-medium t-50">
          <Link to="/articles" className="hover-t transition-colors duration-300">
            文档
          </Link>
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
        <div className="mt-4 flex items-center gap-3 text-[12.5px] font-medium t-50">
          <span className="glass-chip rounded-full px-3 py-1 t-70">{article.category}</span>
          <span>约 {article.minutes} 分钟读完</span>
        </div>

        {body === null && !bodyError ? (
          <div className="mt-16 flex items-center gap-3 t-50" role="status">
            <motion.span
              className="h-2 w-2 rounded-full bg-[#2997ff]"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
            <span className="text-[13px]">正在加载正文…</span>
          </div>
        ) : bodyError ? (
          <p className="mt-16 t-60 text-[14px]" role="alert">
            正文加载失败，请刷新重试。
          </p>
        ) : (
          <div className="md-body mt-10">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSlug]}
              components={{
                a: ({ href = "", children, title }) =>
                  href.startsWith("/articles/") ? (
                    <Link to={href} title={title}>
                      {children}
                    </Link>
                  ) : (
                    <a href={href} title={title}>
                      {children}
                    </a>
                  ),
                img: ({ src = "", alt = "", title }) => {
                  const imageAlt = alt.trim() || fallbackAlt;
                  return (
                    <button
                      type="button"
                      className="md-image-button"
                      aria-label={`放大查看：${imageAlt}`}
                      onClick={() => openImage(String(src), imageAlt)}
                    >
                      <img
                        src={src}
                        alt={imageAlt}
                        title={title}
                        loading="lazy"
                        decoding="async"
                        className="md-zoom"
                      />
                    </button>
                  );
                },
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        )}

        <nav aria-label="同系列文章" className="mt-16 grid gap-4 border-t border-soft pt-8 sm:grid-cols-2">
          {previous ? (
            <Link to={`/articles/${previous.slug}`} className="group">
              <div
                className="docs-card flex h-full flex-col rounded-2xl p-5 transition-transform duration-500 group-hover:-translate-y-1"
                style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
              >
                <span className="t-50 flex items-center gap-1.5 text-[12px] font-medium">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="2.2" aria-hidden>
                    <path d="M19 12H5M11 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  上一篇 · 第 {String(previous.order).padStart(2, "0")} 篇
                </span>
                <span className="mt-2 line-clamp-1 text-[15px] font-semibold tracking-tight t-85">{previous.title}</span>
              </div>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next && (
            <Link to={`/articles/${next.slug}`} className="group">
              <div
                className="docs-card flex h-full flex-col items-end rounded-2xl p-5 text-right transition-transform duration-500 group-hover:-translate-y-1"
                style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
              >
                <span className="t-50 flex items-center gap-1.5 text-[12px] font-medium">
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

        {body !== null && site.comments.provider === "giscus" && (
          <Comments key={article.slug} articleSlug={article.slug} config={site.comments} />
        )}
      </motion.div>

      {createPortal(
        <AnimatePresence>
          {zoom && (
            <motion.div
              ref={zoomDialogRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[80] flex items-center justify-center p-6"
              onClick={closeZoom}
              role="dialog"
              aria-modal="true"
              aria-label={`查看大图：${zoom.alt}`}
              tabIndex={-1}
            >
              <div
                className="absolute inset-0"
                style={{
                  background: "rgb(var(--ink) / 0.82)",
                  backdropFilter: "blur(18px)",
                  WebkitBackdropFilter: "blur(18px)",
                }}
              />
              <button
                ref={zoomCloseRef}
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  closeZoom();
                }}
                className="glass-chip absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full t-90"
                aria-label="关闭大图"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="2" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
              <motion.img
                src={zoom.src}
                alt={zoom.alt}
                initial={{ scale: 0.92, y: 18 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 12 }}
                transition={{ duration: 0.45, ease: EASE }}
                onClick={(event) => event.stopPropagation()}
                className="relative max-h-[86vh] max-w-[92vw] rounded-2xl object-contain shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]"
              />
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </DocsLayout>
  );
}
