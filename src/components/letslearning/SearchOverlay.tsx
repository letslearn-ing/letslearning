import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useContent } from "../../content/ContentContext";
import { loadAllMarkdown } from "../../content/loaders";
import type { ArticleMeta, Video } from "../../content/types";
import { smallCover } from "../../content/videoAssets";
import { useDialog } from "../../hooks/useDialog";

const EASE = [0.16, 1, 0.3, 1] as const;

interface Props {
  open: boolean;
  onClose: () => void;
}

type Result =
  | { kind: "video"; video: Video }
  | { kind: "article"; article: ArticleMeta };

function fmtViews(n: number) {
  return n >= 10000 ? `${(n / 10000).toFixed(1)} 万` : `${n}`;
}

export default function SearchOverlay({ open, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const closeOverlay = useCallback(() => {
    setQuery("");
    setActive(0);
    onClose();
  }, [onClose]);

  useDialog({
    open,
    onClose: closeOverlay,
    containerRef: panelRef,
    initialFocusRef: inputRef,
  });

  const { videosData, articlesData } = useContent();
  const [mdIndex, setMdIndex] = useState<Map<string, string> | null>(null);

  // 打开搜索时后台预载全部文章正文（用于全文搜索）
  useEffect(() => {
    if (!open || mdIndex) return;
    let alive = true;
    loadAllMarkdown(articlesData).then((m) => {
      if (alive) setMdIndex(new Map(m));
    });
    return () => {
      alive = false;
    };
  }, [open, mdIndex, articlesData]);

  const { videos, articles, flat } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { videos: [] as Video[], articles: [] as ArticleMeta[], flat: [] as Result[] };

    const seriesName = (id: string) => videosData.series.find((s) => s.id === id)?.name ?? "";
    const vs = videosData.videos
      .filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.subtitle.toLowerCase().includes(q) ||
          v.episode.toLowerCase().includes(q) ||
          v.fullTitle.toLowerCase().includes(q) ||
          seriesName(v.series).toLowerCase().includes(q)
      )
      .slice(0, 6);

    const as = articlesData.articles
      .filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          (mdIndex?.get(a.slug) ?? "").toLowerCase().includes(q)
      )
      .slice(0, 6);

    const flat: Result[] = [
      ...vs.map((v): Result => ({ kind: "video", video: v })),
      ...as.map((a): Result => ({ kind: "article", article: a })),
    ];
    return { videos: vs, articles: as, flat };
  }, [query, videosData, articlesData, mdIndex]);

  const selectedIndex = flat.length ? Math.min(active, flat.length - 1) : 0;

  const pick = useCallback(
    (r: Result) => {
      closeOverlay();
      if (r.kind === "video") {
        if (pathname === "/") {
          window.dispatchEvent(new CustomEvent("ll-play-video", { detail: r.video.bvid }));
        } else {
          navigate("/", { state: { playBvid: r.video.bvid } });
        }
      } else {
        navigate(`/articles/${r.article.slug}`);
      }
    },
    [closeOverlay, navigate, pathname]
  );

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" && flat.length) {
      e.preventDefault();
      setActive((index) => Math.min(index + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (e.key === "Enter" && flat[selectedIndex]) {
      pick(flat[selectedIndex]);
    }
  };

  const itemClass = (selected: boolean) =>
    `group flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left transition-colors duration-300 ${
      selected ? "surface-2" : "hover-surface-1"
    }`;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
          onClick={closeOverlay}
        >
          {/* 背景遮罩 */}
          <div
            className="absolute inset-0"
            aria-hidden="true"
            style={{
              background: "rgb(var(--ink) / 0.72)",
              backdropFilter: "blur(18px) saturate(150%)",
              WebkitBackdropFilter: "blur(18px) saturate(150%)",
            }}
          />

          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 26, scale: 0.97, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 18, scale: 0.98, filter: "blur(6px)" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="glass-deep glass-sheen relative w-full max-w-2xl overflow-hidden rounded-[28px]"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="全站搜索"
            tabIndex={-1}
          >
            {/* 输入区 */}
            <div className="flex items-center gap-4 border-b border-soft px-6 py-5">
              <svg viewBox="0 0 24 24" className="t-45 h-5 w-5 shrink-0 fill-none stroke-current" strokeWidth="2" aria-hidden>
                <circle cx="11" cy="11" r="7" />
                <path d="M20.5 20.5L16 16" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKey}
                placeholder="搜索视频与文章…"
                aria-label="搜索视频与文章"
                role="combobox"
                aria-expanded={flat.length > 0}
                aria-controls="search-results"
                aria-activedescendant={flat.length ? `search-result-${selectedIndex}` : undefined}
                className="search-input t-95 w-full bg-transparent text-[17px] font-medium tracking-tight outline-none"
                style={{ caretColor: "#2997ff" }}
              />
              <kbd className="glass-chip hidden shrink-0 rounded-md px-2 py-1 text-[11px] font-medium t-50 sm:block">
                ESC
              </kbd>
              <button
                type="button"
                onClick={closeOverlay}
                className="glass-chip flex h-9 w-9 shrink-0 items-center justify-center rounded-full t-80"
                aria-label="关闭搜索"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* 结果区 */}
            <div id="search-results" className="max-h-[52vh] overflow-y-auto p-3" role="listbox" aria-label="搜索结果">
              {query.trim() === "" && (
                <div className="px-4 py-10 text-center">
                  <p className="t-40 text-[14px]">输入关键词，搜索全部视频与文章</p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    {["递归", "动态规划", "Numpy", "雅思", "梯度下降"].map((hint) => (
                      <button
                        key={hint}
                        onClick={() => {
                          setQuery(hint);
                          setActive(0);
                        }}
                        className="glass-chip rounded-full px-3.5 py-1.5 text-[12px] font-medium t-60 transition-all duration-300 hover-surface-2 hover-t"
                      >
                        {hint}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {query.trim() !== "" && flat.length === 0 && (
                <div className="px-4 py-10 text-center">
                  <p className="t-40 text-[14px]">没有找到与「{query.trim()}」相关的内容</p>
                </div>
              )}

              {videos.length > 0 && (
                <div className="mb-2">
                  <p className="t-40 px-4 pb-1.5 pt-2 text-[11px] font-semibold tracking-[0.18em]">视频</p>
                  {videos.map((video, index) => (
                    <button
                      key={video.bvid}
                      id={`search-result-${index}`}
                      type="button"
                      role="option"
                      aria-selected={selectedIndex === index}
                      onClick={() => pick({ kind: "video", video })}
                      className={itemClass(selectedIndex === index)}
                    >
                      <span className="relative h-12 w-[85px] shrink-0 overflow-hidden rounded-lg">
                        <img
                          src={smallCover(video)}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="t-40 block text-[11px] font-medium">
                          {video.episode} · {fmtViews(video.views)} 次观看
                        </span>
                        <span className="t-90 mt-0.5 block truncate text-[14.5px] font-semibold tracking-tight">
                          {video.title}
                        </span>
                      </span>
                      <svg viewBox="0 0 24 24" className="t-30 h-4 w-4 shrink-0 fill-current" aria-hidden>
                        <path d="M8 5.14v13.72c0 .9.98 1.45 1.74.97l11.02-6.86a1.15 1.15 0 0 0 0-1.94L9.74 4.17A1.14 1.14 0 0 0 8 5.14z" />
                      </svg>
                    </button>
                  ))}
                </div>
              )}

              {articles.length > 0 && (
                <div>
                  <p className="t-40 px-4 pb-1.5 pt-2 text-[11px] font-semibold tracking-[0.18em]">文章</p>
                  {articles.map((article, articleIndex) => {
                    const index = videos.length + articleIndex;
                    return (
                      <button
                        key={article.slug}
                        id={`search-result-${index}`}
                        type="button"
                        role="option"
                        aria-selected={selectedIndex === index}
                        onClick={() => pick({ kind: "article", article })}
                        className={itemClass(selectedIndex === index)}
                      >
                        <span className="glass-chip flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                          <svg viewBox="0 0 24 24" className="t-70 h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.8" aria-hidden>
                            <path d="M7 3.5h7.5L19 8v12.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1z" strokeLinejoin="round" />
                            <path d="M14 3.5V8H19M9 12.5h6M9 16h4" strokeLinecap="round" />
                          </svg>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="t-40 block text-[11px] font-medium">{article.category}</span>
                          <span className="t-90 mt-0.5 block truncate text-[14.5px] font-semibold tracking-tight">
                            {article.title}
                          </span>
                          <span className="t-45 mt-0.5 block truncate text-[12.5px]">{article.excerpt}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
