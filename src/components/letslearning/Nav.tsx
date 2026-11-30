import { Link, useLocation } from "react-router";

const BILIBILI_SPACE = "https://space.bilibili.com/25488437";

interface Props {
  onOpenSearch: () => void;
}

const linkClass = "text-neutral-500 hover:text-neutral-900";
const activeClass = "text-neutral-900";

/** 顶部导航：链接都靠左，右边只有“关注”。没有分割线，也不固定在顶部。 */
export default function Nav({ onOpenSearch }: Props) {
  const { pathname } = useLocation();
  const onHome = pathname === "/";
  const onArticles = pathname.startsWith("/articles");

  return (
    <header>
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-6 px-4 sm:gap-10 sm:px-6">
        <Link to="/" className="shrink-0 text-[15px] font-semibold text-neutral-900">
          LetsLearning
        </Link>
        <nav aria-label="主导航" className="flex items-center gap-4 text-sm sm:gap-6">
          <Link to="/" className={onHome ? activeClass : linkClass} aria-current={onHome ? "page" : undefined}>
            视频
          </Link>
          <Link
            to="/articles"
            className={onArticles ? activeClass : linkClass}
            aria-current={onArticles ? "page" : undefined}
          >
            文章
          </Link>
          <button type="button" onClick={onOpenSearch} className={linkClass} title="搜索（⌘K / Ctrl+K）">
            搜索
          </button>
        </nav>
        <a
          href={BILIBILI_SPACE}
          target="_blank"
          rel="noreferrer"
          title="在 B 站关注 LetsLearning"
          className="ml-auto shrink-0 rounded-full bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-neutral-700"
        >
          关注
        </a>
      </div>
    </header>
  );
}
