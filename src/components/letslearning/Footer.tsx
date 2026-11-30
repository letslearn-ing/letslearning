import { useEffect, useRef, useState } from "react";
import { useContentState } from "../../content/ContentContext";

const CURRENT_YEAR = new Date().getFullYear();

/** 不蒜子访问统计（免费、免注册）。接近页脚时才用 HTTPS JSONP 加载。 */
function BusuanziStats() {
  const [failed, setFailed] = useState(false);
  const [stats, setStats] = useState<{ pageViews: number; visitors: number } | null>(null);
  const statsRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const target = statsRef.current;
    if (!target || stats) return;

    let observer: IntersectionObserver | null = null;
    let visibilityTimer = 0;
    let script: HTMLScriptElement | null = null;
    let callbackName = "";
    const globalRecord = window as unknown as Record<string, unknown>;

    const cleanupJsonp = () => {
      script?.remove();
      script = null;
      if (callbackName) delete globalRecord[callbackName];
    };

    const loadStats = () => {
      if (script || stats) return;
      const nonce = window.crypto.getRandomValues(new Uint32Array(1))[0];
      callbackName = `BusuanziCallback_${nonce}`;
      globalRecord[callbackName] = (payload: { site_pv?: number; site_uv?: number }) => {
        if (Number.isFinite(payload.site_pv) && Number.isFinite(payload.site_uv)) {
          setStats({ pageViews: payload.site_pv ?? 0, visitors: payload.site_uv ?? 0 });
        } else {
          setFailed(true);
        }
        cleanupJsonp();
      };

      script = document.createElement("script");
      script.src = `https://busuanzi.ibruce.info/busuanzi?jsonpCallback=${encodeURIComponent(callbackName)}`;
      script.async = true;
      script.referrerPolicy = "strict-origin-when-cross-origin";
      script.onerror = () => {
        setFailed(true);
        cleanupJsonp();
      };
      document.body.appendChild(script);
    };

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          window.clearTimeout(visibilityTimer);
          if (!entries.some((entry) => entry.isIntersecting)) return;
          // 首页代码块加载时 Footer 会短暂位于 Suspense 占位页下方；延迟复核可避免误加载统计。
          visibilityTimer = window.setTimeout(() => {
            const rect = target.getBoundingClientRect();
            if (rect.top <= window.innerHeight + 300 && rect.bottom >= -300) {
              loadStats();
              observer?.disconnect();
            }
          }, 800);
        },
        { rootMargin: "300px" }
      );
      observer.observe(target);
    } else {
      loadStats();
    }

    return () => {
      window.clearTimeout(visibilityTimer);
      observer?.disconnect();
      cleanupJsonp();
    };
  }, [stats]);

  if (failed) return null;
  return (
    <p ref={statsRef} aria-live="polite">
      本站总访问量 <span>{stats?.pageViews ?? "-"}</span> 次 · 访客 <span>{stats?.visitors ?? "-"}</span> 人
    </p>
  );
}

export default function Footer() {
  // 内容未就绪时 Footer 也会渲染（加载页），此时不显示统计
  const { content } = useContentState();
  const provider = content?.site.analytics.provider ?? "none";
  // 本机预览不加载统计：不蒜子按域名计数，localhost 是全世界所有本机网站的总数，也不该把开发时的访问算进去
  const local = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  return (
    <footer className="mt-24 border-t border-neutral-200">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-xs leading-relaxed text-neutral-500 sm:flex-row sm:justify-between sm:gap-6 sm:px-6">
        <p>
          © {CURRENT_YEAR} LetsLearning · 视频内容托管于哔哩哔哩，本站仅提供聚合与站内播放 ·{" "}
          <a
            href="https://space.bilibili.com/25488437"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-neutral-900"
          >
            在 B 站关注
          </a>
        </p>
        {provider === "busuanzi" && !local && <BusuanziStats />}
      </div>
    </footer>
  );
}
