import { Link, useLocation } from "react-router";

const BILIBILI_SPACE = "https://space.bilibili.com/25488437";

interface Props {
  onOpenSearch: () => void;
}

const linkClass = "text-neutral-500 hover:text-neutral-900";

export default function Nav({ onOpenSearch }: Props) {
  const { pathname } = useLocation();
  const onHome = pathname === "/";
  const onArticles = pathname.startsWith("/articles");

  // 在首页用页内锚点；在别的页面跳回首页，再由首页滚到那一节
  const section = (id: string, label: string) =>
    onHome ? (
      <a href={`#${id}`} className={linkClass}>
        {label}
      </a>
    ) : (
      <Link to={`/#${id}`} className={linkClass}>
        {label}
      </Link>
    );

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="shrink-0 text-[15px] font-semibold text-neutral-900">
          LetsLearning
        </Link>
        <nav aria-label="主导航" className="flex items-center gap-4 text-sm sm:gap-6">
          {section("videos", "视频")}
          <Link
            to="/articles"
            className={onArticles ? "text-neutral-900" : linkClass}
            aria-current={onArticles ? "page" : undefined}
          >
            文章
          </Link>
          {section("about", "关于")}
          <button type="button" onClick={onOpenSearch} className={linkClass} title="搜索（⌘K / Ctrl+K）">
            搜索
          </button>
          <a href={BILIBILI_SPACE} target="_blank" rel="noreferrer" className={linkClass}>
            B 站
          </a>
        </nav>
      </div>
    </header>
  );
}
