import { Link, useLocation } from "react-router";
import { useContentState } from "../../content/ContentContext";

const BILIBILI_SPACE = "https://space.bilibili.com/25488437";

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

  return (
    <header>
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4 sm:gap-10 sm:px-6">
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
