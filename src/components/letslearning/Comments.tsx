import { useEffect, useRef, useState } from "react";
import type { GiscusCommentsConfig } from "../../content/types";

const GISCUS_ORIGIN = "https://giscus.app";
const GISCUS_THEME_ROOT = "https://letslearn.ing/giscus-themes";

function giscusTheme() {
  const root = document.documentElement;
  // 本地 HTTP 页面无法被 HTTPS iframe 当作样式源；开发时使用内置主题，线上加载站点自托管皮肤。
  const local = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if (root.classList.contains("neu")) return local ? "light" : `${GISCUS_THEME_ROOT}/neumorphic.css`;
  if (root.classList.contains("light")) return local ? "light" : `${GISCUS_THEME_ROOT}/liquid-light.css`;
  return local ? "dark_dimmed" : `${GISCUS_THEME_ROOT}/liquid-dark.css`;
}

interface Props {
  articleSlug: string;
  config: GiscusCommentsConfig;
}

/**
 * 基于 GitHub Discussions 的无服务器评论区。
 * 接近评论区时才加载 Giscus，评论按文章 canonical 路径稳定映射。
 */
export default function Comments({ articleSlug, config }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed) return;
    const section = sectionRef.current;
    const mount = mountRef.current;
    if (!section || !mount) return;

    let loaded = false;
    let observer: IntersectionObserver | null = null;

    const updateTheme = () => {
      const frame = mount.querySelector<HTMLIFrameElement>("iframe.giscus-frame");
      frame?.contentWindow?.postMessage(
        { giscus: { setConfig: { theme: giscusTheme() } } },
        GISCUS_ORIGIN
      );
    };

    const themeObserver = new MutationObserver(updateTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const load = () => {
      if (loaded) return;
      loaded = true;
      setStarted(true);

      const script = document.createElement("script");
      script.src = `${GISCUS_ORIGIN}/client.js`;
      script.async = true;
      script.crossOrigin = "anonymous";
      script.setAttribute("data-repo", config.repo);
      script.setAttribute("data-repo-id", config.repoId);
      script.setAttribute("data-category", config.category);
      script.setAttribute("data-category-id", config.categoryId);
      script.setAttribute("data-mapping", "specific");
      script.setAttribute("data-term", `/articles/${articleSlug}/`);
      script.setAttribute("data-strict", "1");
      script.setAttribute("data-reactions-enabled", "1");
      script.setAttribute("data-emit-metadata", "0");
      script.setAttribute("data-input-position", "top");
      script.setAttribute("data-theme", giscusTheme());
      script.setAttribute("data-lang", "zh-CN");
      script.setAttribute("data-loading", "lazy");
      script.onload = () => setReady(true);
      script.onerror = () => setFailed(true);
      mount.appendChild(script);
    };

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            load();
            observer?.disconnect();
          }
        },
        { rootMargin: "500px" }
      );
      observer.observe(section);
    } else {
      load();
    }

    return () => {
      observer?.disconnect();
      themeObserver.disconnect();
      mount.replaceChildren();
    };
  }, [articleSlug, config, failed]);

  return (
    <section ref={sectionRef} className="mt-14 border-t border-soft pt-10" aria-labelledby="comments-title">
      <div className="mb-6">
        <p className="t-40 text-[11px] font-semibold tracking-[0.18em]">DISCUSSION</p>
        <h2 id="comments-title" className="mt-2 text-[22px] font-semibold tracking-tight t-90">
          讨论与评论
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed t-50">欢迎交流问题与学习心得，请保持友善并围绕文章内容讨论。</p>
      </div>

      {failed ? (
        <div className="docs-card rounded-2xl px-5 py-6 text-[13px] leading-relaxed t-60" role="alert">
          评论区暂时无法加载。你可以前往{" "}
          <a
            href={`https://github.com/${config.repo}/discussions`}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#2997ff] underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current"
          >
            GitHub Discussions
          </a>{" "}
          参与讨论。
        </div>
      ) : (
        <div className="relative min-h-[220px]" aria-live="polite">
          <div ref={mountRef} className="giscus-mount min-h-[220px]" />
          {!ready && (
            <div
              className="docs-card absolute inset-x-0 top-0 flex min-h-[160px] items-center justify-center rounded-2xl px-5 text-[13px] t-50"
              role="status"
            >
              {started ? "正在连接 GitHub Discussions…" : "评论将在滚动到此处时加载…"}
            </div>
          )}
        </div>
      )}

      <p className="mt-4 text-[11.5px] leading-relaxed t-40">
        评论由 Giscus 和 GitHub Discussions 提供；发表内容需要登录 GitHub，并受{" "}
        <a
          href="https://docs.github.com/zh/site-policy/privacy-policies/github-general-privacy-statement"
          target="_blank"
          rel="noreferrer"
          className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current"
        >
          GitHub 隐私声明
        </a>{" "}
        约束。
      </p>
    </section>
  );
}
