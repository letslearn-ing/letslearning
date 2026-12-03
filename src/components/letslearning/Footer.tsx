import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useContentState } from "../../content/ContentContext";
import { useInBrowser } from "../../hooks/useInBrowser";

const CURRENT_YEAR = new Date().getFullYear();
/** 不蒜子这么久没回应，就当这次没读到 */
const BUSUANZI_TIMEOUT_MS = 10000;

type BusuanziPayload = { site_pv?: number; site_uv?: number };

/**
 * 不蒜子访问统计（免费、免注册），用 HTTPS JSONP。每打开一个页面请求一次，站内点链接换页也算：
 * 不蒜子每收到一次请求，就把总访问量加一，访客按它自己的 cookie 认，返回全站的总访问量和访客数。
 * 2026-12-04 以前要滚到页脚附近才请求，没滚到底的访问、站内换页都没算上（作者发现的）。
 */
function BusuanziStats() {
  const { pathname } = useLocation();
  const [stats, setStats] = useState<{ pageViews: number; visitors: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const latestRequest = useRef(0);

  useEffect(() => {
    const request = ++latestRequest.current;
    const globalRecord = window as unknown as Record<string, unknown>;
    const callbackName = `BusuanziCallback_${window.crypto.getRandomValues(new Uint32Array(1))[0]}`;
    const script = document.createElement("script");
    let settled = false;
    let timer = 0;

    // 换页、卸载时不撤掉还没回来的请求：这次访问已经发出去、算上了，回来时只要还是最新的一次就用它的数
    const settle = (payload: BusuanziPayload | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      script.remove();
      delete globalRecord[callbackName];
      if (request !== latestRequest.current) return;
      if (payload && Number.isFinite(payload.site_pv) && Number.isFinite(payload.site_uv)) {
        setStats({ pageViews: payload.site_pv ?? 0, visitors: payload.site_uv ?? 0 });
        setFailed(false);
      } else {
        setFailed(true);
      }
    };
    timer = window.setTimeout(() => settle(null), BUSUANZI_TIMEOUT_MS);

    globalRecord[callbackName] = (payload: BusuanziPayload) => settle(payload);
    script.src = `https://busuanzi.ibruce.info/busuanzi?jsonpCallback=${encodeURIComponent(callbackName)}`;
    script.async = true;
    script.referrerPolicy = "strict-origin-when-cross-origin";
    script.onerror = () => settle(null);
    document.body.appendChild(script);
  }, [pathname]);

  // 一次也没读到才不显示；读到过就留着最近一次的数
  if (!stats && failed) return null;
  return (
    <p aria-live="polite">
      本站总访问量 <span>{stats?.pageViews ?? "-"}</span> 次 · 访客 <span>{stats?.visitors ?? "-"}</span> 人
    </p>
  );
}

export default function Footer() {
  // 内容未就绪时 Footer 也会渲染（加载页），此时不显示统计
  const { content } = useContentState();
  const provider = content?.site.analytics.provider ?? "none";
  // 统计等浏览器接管以后再加载：构建时预渲染不去请求不蒜子，预渲染的 HTML 里也没有这一行
  const inBrowser = useInBrowser();
  // 本机预览不加载统计：不蒜子按域名计数，localhost 是全世界所有本机网站的总数，也不该把开发时的访问算进去
  const local = inBrowser && ["localhost", "127.0.0.1"].includes(window.location.hostname);
  return (
    <footer className="mt-28">
      <div className="ll-container flex flex-col gap-1 pb-10 text-xs leading-relaxed text-stone-400 sm:flex-row sm:justify-between sm:gap-6 sm:px-6">
        {/* 年份是构建那天的；跨年后、下一次构建之前，浏览器里的年份和预渲染的不一样，不算出错 */}
        <p suppressHydrationWarning>© {CURRENT_YEAR} LetsLearning · 视频托管于哔哩哔哩 · 微信公众号「LetsLearning」</p>
        {provider === "busuanzi" && inBrowser && !local && <BusuanziStats />}
      </div>
    </footer>
  );
}
