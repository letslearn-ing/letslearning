import { useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router";
import { useContentState } from "../../content/ContentContext";

const BILIBILI_SPACE = "https://space.bilibili.com/25488437";

// 版面宽度记在 <html data-layout>（index.html 里那段脚本在页面画出来之前设好）；切换时发这个事件，按钮跟着变
const LAYOUT_EVENT = "ll-layout-change";
function subscribeLayout(onChange: () => void) {
  window.addEventListener(LAYOUT_EVENT, onChange);
  return () => window.removeEventListener(LAYOUT_EVENT, onChange);
}
const isWideLayout = () => document.documentElement.dataset.layout === "wide";

interface Props {
  onOpenSearch: () => void;
}

// href：站外的（计组模拟实验室在自己的子域名上，单独的仓库发布）
const links: { to: string; label: string; href?: string }[] = [
  { to: "/videos", label: "视频" },
  { to: "/articles", label: "文章" },
  { to: "/coa-lab", label: "coa-lab", href: "https://lab.letslearn.ing/" },
  { to: "/skill", label: "Skill" },
];

/** 顶部导航：栏目都靠左；右边是搜索图标和“关注”。没有分割线，也不固定在顶部。 */
export default function Nav({ onOpenSearch }: Props) {
  const { pathname } = useLocation();
  // 文章暂时没有时（作者 2026-12 在整理）不显示“文章”
  const { content } = useContentState();
  const visibleLinks = links.filter((link) => link.to !== "/articles" || Boolean(content?.articlesData.articles.length));
  // 版面宽度：默认是原来的 1024 宽；点“加宽”换成随窗口变宽的宽版，记在本机（index.html 里那段脚本在页面画出来之前读它）。
  // 构建时预渲染没有浏览器，按钮先按默认宽度画；浏览器接管以后按本机记的更新（版面本身一开始就是对的，只是按钮的图标）
  const wide = useSyncExternalStore(subscribeLayout, isWideLayout, () => false);
  const toggleWide = () => {
    const next = !wide;
    if (next) document.documentElement.dataset.layout = "wide";
    else delete document.documentElement.dataset.layout;
    try {
      if (next) localStorage.setItem("ll-layout", "wide");
      else localStorage.removeItem("ll-layout");
    } catch {
      // 浏览器不让存（比如隐私模式）：这一次照样切换，只是下次不记得
    }
    window.dispatchEvent(new Event(LAYOUT_EVENT));
  };

  return (
    <header>
      <div className="ll-container flex h-16 items-center gap-4 sm:gap-10">
        <Link to="/" className="shrink-0 text-[15px] font-semibold text-stone-900">
          LetsLearning
        </Link>
        <nav aria-label="主导航" className="flex items-center gap-3 text-sm sm:gap-6">
          {visibleLinks.map((link) => {
            if (link.href) {
              return (
                <a key={link.to} href={link.href} className="text-stone-500 hover:text-stone-900">
                  {link.label}
                </a>
              );
            }
            const active = pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? "page" : undefined}
                className={active ? "text-stone-900" : "text-stone-500 hover:text-stone-900"}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          {/* 加宽 / 恢复：只在 1024 以上显示，窄屏上两种宽度一样 */}
          <button
            type="button"
            onClick={toggleWide}
            aria-pressed={wide}
            aria-label={wide ? "恢复默认宽度" : "加宽版面"}
            title={wide ? "恢复默认宽度" : "加宽版面"}
            className="hidden h-8 w-8 items-center justify-center rounded-full text-stone-500 hover:text-stone-900 lg:flex"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 fill-none stroke-current"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              {wide ? (
                // 箭头朝里：收回原来的宽度
                <path d="M12 5v14M3 12h6m-3-3 3 3-3 3M21 12h-6m3-3-3 3 3 3" />
              ) : (
                // 箭头朝外：从中间往两边加宽
                <path d="M12 5v14M9 12H3m3-3-3 3 3 3M15 12h6m-3-3 3 3-3 3" />
              )}
            </svg>
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="搜索"
            title="搜索（⌘K / Ctrl+K）"
            className="flex h-8 w-8 items-center justify-center rounded-full text-stone-500 hover:text-stone-900"
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="2" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            </svg>
          </button>
          <a
            href={BILIBILI_SPACE}
            target="_blank"
            rel="noreferrer"
            title="在 B 站关注 LetsLearning"
            className="rounded-full bg-stone-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-stone-700"
          >
            关注
          </a>
        </div>
      </div>
    </header>
  );
}
