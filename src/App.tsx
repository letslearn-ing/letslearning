import { useCallback, useEffect, useState } from "react";
import { Routes, Route } from "react-router";
import { motion } from "framer-motion";
import AmbientBackground from "./components/letslearning/AmbientBackground";
import Nav, { type Theme } from "./components/letslearning/Nav";
import LiquidGlassFilter from "./components/letslearning/LiquidGlassFilter";
import SearchOverlay from "./components/letslearning/SearchOverlay";
import Footer from "./components/letslearning/Footer";
import Home from "./pages/Home";
import ArticlesPage from "./pages/ArticlesPage";
import ArticlePage from "./pages/ArticlePage";
import { ContentProvider, useContentState } from "./content/ContentContext";

function LoadingScreen() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5">
      <motion.span
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fb7299] via-[#e05a86] to-[#7d7aff] text-[22px] font-bold text-white shadow-[0_0_40px_rgba(251,114,153,0.4)]"
        animate={{ scale: [1, 1.06, 1], opacity: [0.85, 1, 0.85] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      >
        L
      </motion.span>
      <motion.span
        className="t-40 text-[13px] font-medium tracking-[0.2em]"
        animate={{ opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      >
        正在加载内容…
      </motion.span>
    </div>
  );
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="headline-gradient text-3xl font-semibold tracking-tight">内容加载失败</h1>
      <p className="t-50 max-w-md text-[14px] leading-relaxed">
        {message}。请检查网络后刷新重试；若持续失败，可能是内容文件缺失。
      </p>
      <button
        onClick={() => window.location.reload()}
        className="glass-chip mt-2 flex h-11 items-center rounded-full px-6 text-[14px] font-medium t-85 transition-transform duration-500 hover:scale-[1.03] active:scale-[0.97]"
      >
        重新加载
      </button>
    </div>
  );
}

function Shell() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return "dark";
    const saved = localStorage.getItem("ll-theme");
    return saved === "light" || saved === "neu" ? saved : "dark";
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const { content, error } = useContentState();

  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle("light", theme === "light");
    el.classList.toggle("neu", theme === "neu");
    localStorage.setItem("ll-theme", theme);
  }, [theme]);

  // ⌘K / Ctrl+K 打开搜索
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  return (
    <div className="relative min-h-screen">
      <AmbientBackground theme={theme} />
      <Nav theme={theme} onThemeChange={setTheme} onOpenSearch={openSearch} />
      <main>
        {error ? (
          <ErrorScreen message={error} />
        ) : !content ? (
          <LoadingScreen />
        ) : (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/articles" element={<ArticlesPage />} />
            <Route path="/articles/:slug" element={<ArticlePage />} />
            <Route path="*" element={<Home />} />
          </Routes>
        )}
      </main>
      <Footer />
      {content && <SearchOverlay open={searchOpen} onClose={closeSearch} />}
      <LiquidGlassFilter />
    </div>
  );
}

export default function App() {
  return (
    <ContentProvider>
      <Shell />
    </ContentProvider>
  );
}
