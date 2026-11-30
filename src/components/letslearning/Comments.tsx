import { useEffect, useRef, useState } from "react";
import type { GiscusCommentsConfig } from "../../content/types";

const GISCUS_ORIGIN = "https://giscus.app";
// 整站只有一种白底样式，评论区用 Giscus 自带的浅色主题
const GISCUS_THEME = "light";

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
      script.setAttribute("data-theme", GISCUS_THEME);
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
      mount.replaceChildren();
    };
  }, [articleSlug, config, failed]);

  return (
    <section ref={sectionRef} className="mt-14 border-t border-neutral-200 pt-8" aria-labelledby="comments-title">
      <h2 id="comments-title" className="text-base font-semibold text-neutral-900">
        评论
      </h2>
      <p className="mt-1 text-sm text-neutral-500">欢迎交流问题与学习心得，请保持友善并围绕文章内容讨论。</p>

      {failed ? (
        <p className="mt-6 text-sm leading-relaxed text-neutral-500" role="alert">
          评论区暂时无法加载。你可以前往{" "}
          <a
            href={`https://github.com/${config.repo}/discussions`}
            target="_blank"
            rel="noreferrer"
            className="text-neutral-900 underline underline-offset-4"
          >
            GitHub Discussions
          </a>{" "}
          参与讨论。
        </p>
      ) : (
        <div className="relative mt-6 min-h-[200px]" aria-live="polite">
          <div ref={mountRef} className="giscus-mount min-h-[200px]" />
          {!ready && (
            <p className="absolute inset-x-0 top-0 text-sm text-neutral-400" role="status">
              {started ? "正在连接 GitHub Discussions…" : "评论将在滚动到此处时加载…"}
            </p>
          )}
        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-neutral-400">
        评论由 Giscus 和 GitHub Discussions 提供；发表内容需要登录 GitHub，并受{" "}
        <a
          href="https://docs.github.com/zh/site-policy/privacy-policies/github-general-privacy-statement"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4 hover:text-neutral-900"
        >
          GitHub 隐私声明
        </a>{" "}
        约束。
      </p>
    </section>
  );
}
