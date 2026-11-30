import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { useContent } from "../../content/ContentContext";

interface DocsLayoutProps {
  /** 当前文章的 slug；为空表示在文章目录页 */
  activeSlug?: string;
  children: ReactNode;
}

/** 文档式布局：左边目录，右边文章。窄屏时目录收在正文上方，点开再看。 */
export default function DocsLayout({ activeSlug, children }: DocsLayoutProps) {
  const { articlesData } = useContent();
  const { categories, articles } = articlesData;
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);

  // 按分类分组，保持 categories 的顺序
  const groups = useMemo(
    () =>
      categories
        .map((category) => ({ category, items: articles.filter((article) => article.category === category) }))
        .filter((group) => group.items.length > 0),
    [categories, articles]
  );

  // 换文章后把左边目录里的当前项滚进可视区
  useEffect(() => {
    if (!activeSlug) return;
    sidebarRef.current?.querySelector<HTMLElement>(`[data-slug="${activeSlug}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeSlug]);

  // onNavigate：窄屏目录里点了文章就收起
  const tree = (onNavigate?: () => void) => (
    <div className="space-y-6">
      <Link
        to="/articles"
        onClick={onNavigate}
        aria-current={activeSlug ? undefined : "page"}
        className={`block rounded px-2 py-1 text-sm ${
          activeSlug ? "text-neutral-600 hover:text-neutral-900" : "bg-neutral-100 font-medium text-neutral-900"
        }`}
      >
        全部文章
      </Link>
      {groups.map(({ category, items }) => (
        <div key={category}>
          <p className="px-2 text-xs font-medium text-neutral-400">{category}</p>
          <ul className="mt-1.5 space-y-0.5">
            {items.map((article) => {
              const active = article.slug === activeSlug;
              return (
                <li key={article.slug}>
                  <Link
                    to={`/articles/${article.slug}`}
                    onClick={onNavigate}
                    data-slug={article.slug}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded px-2 py-1 text-sm leading-snug ${
                      active ? "bg-neutral-100 font-medium text-neutral-900" : "text-neutral-600 hover:text-neutral-900"
                    }`}
                  >
                    {article.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  const activeTitle = articles.find((article) => article.slug === activeSlug)?.title;

  return (
    <div className="mx-auto flex max-w-6xl px-4 sm:px-6">
      <nav
        ref={sidebarRef}
        aria-label="文章目录"
        className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r border-neutral-200 py-8 pr-4 lg:block"
      >
        {tree()}
      </nav>

      <div className="min-w-0 flex-1 py-8 lg:pl-12">
        <details
          className="mb-8 rounded-md border border-neutral-200 lg:hidden"
          open={mobileOpen}
          onToggle={(event) => setMobileOpen(event.currentTarget.open)}
        >
          <summary className="cursor-pointer select-none px-4 py-3 text-sm text-neutral-900">
            目录
            {activeTitle && <span className="text-neutral-500"> · {activeTitle}</span>}
          </summary>
          <nav aria-label="文章目录" className="border-t border-neutral-200 px-2 py-4">
            {tree(() => setMobileOpen(false))}
          </nav>
        </details>
        <div className="max-w-3xl">{children}</div>
      </div>
    </div>
  );
}
