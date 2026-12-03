import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Route, Routes } from "react-router";
import Nav from "./components/letslearning/Nav";
import Footer from "./components/letslearning/Footer";
import ContentProvider from "./content/ContentProvider";
import { useContentState } from "./content/ContentContext";
import type { Content } from "./content/types";

// 首页是首要入口：在根路径尽早请求代码块，同时避免文章直达时下载首页代码。
// 构建时在 Node 里预渲染（src/entry-server.ts），那里没有 window。
const initialHome =
  typeof window !== "undefined" && window.location.pathname === "/" ? import("./pages/Home") : null;
const Home = lazy(() => initialHome ?? import("./pages/Home"));
const VideosPage = lazy(() => import("./pages/VideosPage"));
const VideoPage = lazy(() => import("./pages/VideoPage"));
const SkillPage = lazy(() => import("./pages/SkillPage"));
const ArticlesPage = lazy(() => import("./pages/ArticlesPage"));
const ArticlePage = lazy(() => import("./pages/ArticlePage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const SearchOverlay = lazy(() => import("./components/letslearning/SearchOverlay"));

function LoadingScreen() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center text-sm text-stone-400" role="status">
      正在加载…
    </div>
  );
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <h1 className="text-xl font-semibold text-stone-900">内容加载失败</h1>
      <p className="mt-3 text-sm leading-relaxed text-stone-500">
        {message}。请检查网络后刷新重试；若持续失败，可能是内容文件缺失。
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-6 rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-900 hover:bg-stone-50"
      >
        重新加载
      </button>
    </div>
  );
}

function Shell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchUsed, setSearchUsed] = useState(false);
  const { content, error } = useContentState();
  // 文章暂时没有时（作者 2026-12 在整理），文章页的地址按“页面不存在”处理
  const hasArticles = Boolean(content?.articlesData.articles.length);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchUsed(true);
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openSearch = useCallback(() => {
    setSearchUsed(true);
    setSearchOpen(true);
  }, []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  return (
    <div className="flex min-h-screen flex-col">
      <Nav onOpenSearch={openSearch} />
      <main className="flex-1">
        {error ? (
          <ErrorScreen message={error} />
        ) : !content ? (
          <LoadingScreen />
        ) : (
          <Suspense fallback={<LoadingScreen />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/videos" element={<VideosPage />} />
              <Route path="/videos/:bvid" element={<VideoPage />} />
              <Route path="/skill" element={<SkillPage />} />
              {hasArticles && <Route path="/articles" element={<ArticlesPage />} />}
              {hasArticles && <Route path="/articles/:slug" element={<ArticlePage />} />}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        )}
      </main>
      {content && <Footer />}
      {content && searchUsed && (
        <Suspense fallback={null}>
          <SearchOverlay open={searchOpen} onClose={closeSearch} />
        </Suspense>
      )}
    </div>
  );
}

export default function App({ initialContent }: { initialContent?: Content }) {
  return (
    <ContentProvider initialContent={initialContent}>
      <Shell />
    </ContentProvider>
  );
}
