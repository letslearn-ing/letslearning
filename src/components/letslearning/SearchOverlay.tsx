import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router";
import { useContent } from "../../content/ContentContext";
import { loadAllMarkdown } from "../../content/loaders";
import type { ArticleMeta, Video } from "../../content/types";
import { smallCover } from "../../content/videoAssets";
import { viewsLabel } from "../../content/format";
import { useDialog } from "../../hooks/useDialog";

interface Props {
  open: boolean;
  onClose: () => void;
}

type Result =
  | { kind: "video"; video: Video }
  | { kind: "article"; article: ArticleMeta };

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
    `flex w-full items-center gap-3 rounded px-3 py-2 text-left ${selected ? "bg-neutral-100" : "hover:bg-neutral-50"}`;

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/20 px-4 pt-[12vh]">
      {/* 点外面关闭 */}
      <button type="button" className="absolute inset-0 cursor-default" aria-label="关闭搜索" tabIndex={-1} onClick={closeOverlay} />
      <div
        ref={panelRef}
        className="relative w-full max-w-xl overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-lg"
        role="dialog"
        aria-modal="true"
        aria-label="全站搜索"
        tabIndex={-1}
      >
        <div className="flex items-center gap-3 border-b border-neutral-200 px-4">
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
            className="h-12 w-full bg-transparent text-base text-neutral-900 outline-none placeholder:text-neutral-400"
          />
          <button type="button" onClick={closeOverlay} className="shrink-0 text-sm text-neutral-500 hover:text-neutral-900">
            关闭
          </button>
        </div>

        <div id="search-results" className="max-h-[60vh] overflow-y-auto p-2" role="listbox" aria-label="搜索结果">
          {query.trim() === "" && (
            <div className="px-3 py-6 text-sm text-neutral-500">
              <p>输入关键词，搜索全部视频与文章。试试：</p>
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {["递归", "动态规划", "Numpy", "雅思", "梯度下降"].map((hint) => (
                  <button
                    key={hint}
                    type="button"
                    onClick={() => {
                      setQuery(hint);
                      setActive(0);
                    }}
                    className="text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
                  >
                    {hint}
                  </button>
                ))}
              </p>
            </div>
          )}

          {query.trim() !== "" && flat.length === 0 && (
            <p className="px-3 py-6 text-sm text-neutral-500">没有找到与「{query.trim()}」相关的内容</p>
          )}

          {videos.length > 0 && (
            <div className="mb-2">
              <p className="px-3 pb-1 pt-2 text-xs text-neutral-400">视频</p>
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
                  <img
                    src={smallCover(video)}
                    alt=""
                    className="h-10 w-[71px] shrink-0 rounded object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-neutral-900">{video.title}</span>
                    <span className="block truncate text-xs text-neutral-500">
                      {video.episode} · {viewsLabel(video.views)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {articles.length > 0 && (
            <div>
              <p className="px-3 pb-1 pt-2 text-xs text-neutral-400">文章</p>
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
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-neutral-900">{article.title}</span>
                      <span className="block truncate text-xs text-neutral-500">
                        {article.category} · {article.excerpt}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
