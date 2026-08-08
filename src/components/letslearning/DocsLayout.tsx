import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useContent } from "../../content/ContentContext";
import { useSpecular } from "../../hooks/useSpecular";
import { useDialog } from "../../hooks/useDialog";

const EASE = [0.16, 1, 0.3, 1] as const;

const categoryGlyph: Record<string, string> = {
  "Python 基础": "Py",
  "数据科学": "DS",
  "C++ 算法": "C++",
  "C++ 核心": "cc",
  "英语词汇": "En",
};

const categoryTint: Record<string, string> = {
  "Python 基础": "#4c9bd6",
  "数据科学": "#5ac8fa",
  "C++ 算法": "#2997ff",
  "C++ 核心": "#8b88ff",
  "英语词汇": "#30d158",
};

interface DocsLayoutProps {
  /** 当前激活的文章 slug；为空表示处于分类概览 */
  activeSlug?: string;
  children: React.ReactNode;
}

export default function DocsLayout({ activeSlug, children }: DocsLayoutProps) {
  const { articlesData } = useContent();
  const { categories, articles } = articlesData;
  const [openCats, setOpenCats] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(categories.map((category) => [category, true]))
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useSpecular<HTMLElement>();
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  useDialog({
    open: mobileNavOpen,
    onClose: closeMobileNav,
    containerRef: drawerRef,
  });

  // 按分类分组，保持 categories 的顺序
  const grouped = useMemo(
    () =>
      categories.map((cat) => ({
        cat,
        items: articles.filter((a) => a.category === cat),
      })),
    [categories, articles]
  );

  // 将激活项滚动进可视区
  useEffect(() => {
    if (!activeSlug || !listRef.current) return;
    const element = listRef.current.querySelector<HTMLElement>(`[data-slug="${activeSlug}"]`);
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    element?.scrollIntoView({ block: "nearest", behavior });
  }, [activeSlug]);

  const toggleCat = (cat: string) =>
    setOpenCats((prev) => ({ ...prev, [cat]: !prev[cat] }));

  const tree = (onNavigate?: () => void) => (
    <div className="flex flex-col gap-1">
      {grouped.map(({ cat, items }) => {
        const open = openCats[cat] ?? true;
        const tint = categoryTint[cat] ?? "#5ac8fa";
        const glyph = categoryGlyph[cat] ?? cat.trim().slice(0, 2);
        return (
          <div key={cat}>
            {/* 分类分组头（Xcode 分组行） */}
            <button
              type="button"
              onClick={() => toggleCat(cat)}
              className="docs-group hover-surface-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-[7px] text-left"
              aria-expanded={open}
            >
              <motion.svg
                viewBox="0 0 24 24"
                className="t-40 h-[11px] w-[11px] shrink-0 fill-none stroke-current"
                strokeWidth="2.6"
                animate={{ rotate: open ? 90 : 0 }}
                transition={{ duration: 0.35, ease: EASE }}
                aria-hidden
              >
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </motion.svg>
              <span
                className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] text-[9px] font-bold"
                style={{ background: `${tint}26`, color: tint }}
              >
                {glyph}
              </span>
              <span className="t-70 truncate text-[13px] font-medium">{cat}</span>
              <span className="t-30 ml-auto text-[11px] font-medium tabular-nums">{items.length}</span>
            </button>

            {/* 子项 */}
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="overflow-hidden"
                >
                  <div className="docs-tree-indent ml-[18px] flex flex-col gap-[1px] py-[2px] pl-3">
                    {items.map((a) => {
                      const active = a.slug === activeSlug;
                      return (
                        <Link
                          key={a.slug}
                          data-slug={a.slug}
                          to={`/articles/${a.slug}`}
                          onClick={onNavigate}
                          className={`docs-item relative flex items-center gap-2 rounded-lg px-2.5 py-[7px] text-[13px] transition-colors duration-300 ${
                            active ? "docs-item-active" : "t-55 hover-surface-1 hover-t-85"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="docs-active-mark"
                              className="docs-active-bg absolute inset-0"
                              transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            />
                          )}
                          <span className="relative z-10 flex min-w-0 items-baseline gap-2">
                            <span className={`shrink-0 text-[10.5px] font-semibold tabular-nums ${active ? "" : "t-30"}`}>
                              {String(a.order).padStart(2, "0")}
                            </span>
                            <span className="truncate font-medium tracking-[-0.01em]">{a.title}</span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="relative mx-auto max-w-[1240px] px-4 pb-24 pt-24 sm:px-6 sm:pt-28">
      {/* 底层：一整块大面板（内容层） */}
      <div className="glass-deep docs-shell flex min-h-[calc(100vh-9rem)] rounded-[20px] p-1.5 sm:rounded-[26px] sm:p-3">
        {/* ===== 桌面侧栏：浮于底层之上的玻璃层（macOS 26 风格，撑满可视高、内部滚动） ===== */}
        <aside ref={sidebarRef} className="glass glass-live docs-sidebar sticky top-[104px] hidden h-[calc(100vh-128px)] w-[252px] shrink-0 flex-col self-start overflow-hidden rounded-[14px] lg:flex xl:w-[268px]">
          <div className="docs-sidebar-head flex h-12 shrink-0 items-center justify-between px-5">
            <span className="t-40 text-[11px] font-semibold tracking-[0.14em]">文档目录</span>
            <Link
              to="/articles"
              className="t-45 hover-t text-[12px] font-medium transition-colors duration-300"
            >
              全部
            </Link>
          </div>
          <div ref={listRef} className="flex-1 overflow-y-auto px-3 pb-6 pt-2 no-scrollbar">
            {tree()}
          </div>
          <div className="docs-sidebar-foot shrink-0 px-5 py-3.5">
            <span className="t-30 text-[11px] font-medium">共 {articles.length} 篇 · 持续更新</span>
          </div>
        </aside>

        {/* ===== 内容区（底层的一部分，无独立玻璃层） ===== */}
        <div className="docs-content min-w-0 flex-1">
          {/* 移动端/平板 目录开关（1024px 以下显示） */}
          <div className="docs-mobilebar sticky top-[72px] z-30 flex items-center gap-2 px-3 py-2.5 sm:top-20 sm:px-4 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="glass-chip flex h-9 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium t-80"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.9" aria-hidden>
                <path d="M4 6h16M4 12h10M4 18h7" strokeLinecap="round" />
              </svg>
              目录
            </button>
            {activeSlug && (
              <span className="t-50 min-w-0 truncate text-[13px]">
                {articles.find((a) => a.slug === activeSlug)?.title}
              </span>
            )}
          </div>

          <div className="px-4 pb-16 pt-3 sm:px-6 sm:pt-4 md:px-10 lg:px-12 lg:pt-10 xl:px-14">{children}</div>
        </div>
      </div>

      {/* ===== 移动端抽屉 ===== */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[60] lg:hidden"
            onClick={closeMobileNav}
          >
            <div
              className="absolute inset-0"
              aria-hidden="true"
              style={{
                background: "rgb(var(--ink) / 0.6)",
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
              }}
            />
            <motion.div
              ref={drawerRef}
              initial={{ x: -300, opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0.6 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="glass-deep docs-drawer absolute inset-y-0 left-0 flex w-[290px] flex-col rounded-r-[24px]"
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="文档目录"
              tabIndex={-1}
            >
              <div className="docs-sidebar-head flex h-14 shrink-0 items-center justify-between px-5">
                <span className="t-40 text-[11px] font-semibold tracking-[0.14em]">文档目录</span>
                <button
                  type="button"
                  onClick={closeMobileNav}
                  className="t-50 hover-t flex h-8 w-8 items-center justify-center rounded-full transition-colors"
                  aria-label="关闭目录"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" aria-hidden>
                    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-3 pb-8 pt-1">
                {tree(closeMobileNav)}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
