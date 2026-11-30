import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useParams } from "react-router";
import ReactMarkdown from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import Comments from "../components/letslearning/Comments";
import DocsLayout from "../components/letslearning/DocsLayout";
import Seo from "../components/letslearning/Seo";
import { useContent } from "../content/ContentContext";
import { loadArticleMarkdown } from "../content/loaders";
import { useDialog } from "../hooks/useDialog";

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
        <h1 className="text-2xl font-semibold text-stone-900">文章不存在</h1>
        <p className="mt-3 text-sm text-stone-500">
          这篇文章可能已被移动或删除。
          <Link to="/articles" className="ml-1 underline underline-offset-4 hover:text-stone-900">
            返回全部文章
          </Link>
        </p>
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

  return (
    <DocsLayout activeSlug={article.slug}>
      <Seo
        title={article.title}
        description={article.excerpt}
        path={`/articles/${article.slug}/`}
        type="article"
        jsonLd={jsonLd}
      />
      <article>
        <p className="text-sm font-medium text-stone-500">
          {article.category} · 第 {String(article.order).padStart(2, "0")} 篇
        </p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-stone-900">{article.title}</h1>
        <p className="mt-4 text-sm text-stone-400">约 {article.minutes} 分钟读完</p>

        {body === null && !bodyError ? (
          <p className="mt-10 text-sm text-stone-400" role="status">
            正在加载正文…
          </p>
        ) : bodyError ? (
          <p className="mt-10 text-sm text-stone-500" role="alert">
            正文加载失败，请刷新重试。
          </p>
        ) : (
          <div className="md-body mt-8">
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
                      onClick={() => setZoom({ src: String(src), alt: imageAlt })}
                    >
                      <img src={src} alt={imageAlt} title={title} loading="lazy" decoding="async" />
                    </button>
                  );
                },
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        )}
      </article>

      {(previous || next) && (
        <nav aria-label="同分类的上一篇和下一篇" className="mt-16 grid gap-4 text-sm sm:grid-cols-2">
          {previous && (
            <Link
              to={`/articles/${previous.slug}`}
              className="group rounded-2xl bg-stone-100 p-5 transition-colors hover:bg-stone-200/70"
            >
              <span className="block text-xs text-stone-400">← 上一篇</span>
              <span className="mt-2 block font-medium text-stone-900 group-hover:underline">{previous.title}</span>
            </Link>
          )}
          {next && (
            <Link
              to={`/articles/${next.slug}`}
              className="group rounded-2xl bg-stone-100 p-5 text-right transition-colors hover:bg-stone-200/70 sm:col-start-2"
            >
              <span className="block text-xs text-stone-400">下一篇 →</span>
              <span className="mt-2 block font-medium text-stone-900 group-hover:underline">{next.title}</span>
            </Link>
          )}
        </nav>
      )}

      {body !== null && site.comments.provider === "giscus" && (
        <Comments key={article.slug} articleSlug={article.slug} config={site.comments} />
      )}

      {zoom &&
        createPortal(
          <div
            ref={zoomDialogRef}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`查看大图：${zoom.alt}`}
            tabIndex={-1}
          >
            {/* 点图片外面的地方关闭 */}
            <button
              type="button"
              className="absolute inset-0 cursor-zoom-out bg-black/80"
              aria-label="关闭大图"
              tabIndex={-1}
              onClick={closeZoom}
            />
            <img src={zoom.src} alt={zoom.alt} className="relative max-h-[88vh] max-w-full bg-white object-contain" />
            <button
              ref={zoomCloseRef}
              type="button"
              onClick={closeZoom}
              className="absolute right-4 top-4 rounded px-2 py-1 text-sm text-white/80 hover:text-white"
            >
              关闭 ✕
            </button>
          </div>,
          document.body
        )}
    </DocsLayout>
  );
}
