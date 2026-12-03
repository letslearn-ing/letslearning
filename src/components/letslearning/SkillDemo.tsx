import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { demoAsset, type SkillDemo as Demo } from "../../content/skill";
import { useInBrowser } from "../../hooks/useInBrowser";

interface Props {
  demos: Demo[];
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** 系统设了“减少动态效果”没有。构建时预渲染没有浏览器，先当没设；浏览器接管以后按系统设置更新 */
function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false);
}

/**
 * Skill 页的样例：先放一段自动演的预览（录屏），点一下换成真正的样例网页，自己按空格。
 * 样例网页是按 1920×1080 的电脑屏幕做的，手机上只放预览。
 */
export default function SkillDemo({ demos }: Props) {
  const [index, setIndex] = useState(0);
  const [live, setLive] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduceMotion = usePrefersReducedMotion();
  // 全屏按钮只在浏览器接管以后、浏览器支持全屏时才画（预渲染的 HTML 里没有它）
  const canFullscreen = useInBrowser() && Boolean(document.fullscreenEnabled);
  const demo = demos[index];

  // 预览静音自动循环播放；系统设置了“减少动态效果”时不自动播。
  // 接管预渲染的页面时，先按“没设”跑一遍、马上再按系统设置跑一遍，所以设了的要停下来，不能只是不播
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    if (reduceMotion) video.pause();
    else video.play().catch(() => {});
  }, [demo.id, live, reduceMotion]);

  // 样例网页一打开就把键盘交给它，空格直接能用
  const focusDemo = () => {
    iframeRef.current?.focus();
    iframeRef.current?.contentWindow?.focus();
  };

  const openFullscreen = () => {
    setLive(true);
    frameRef.current?.requestFullscreen().catch(() => {});
  };

  // 标签之间用左右方向键切换（WAI-ARIA 的标签页做法）
  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowRight" ? 1 : demos.length - 1)) % demos.length;
    setIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div
        ref={frameRef}
        id="skill-demo-panel"
        role="tabpanel"
        aria-labelledby={`skill-demo-tab-${demo.id}`}
        className="relative aspect-video overflow-hidden rounded-2xl bg-[#0d0d0d] ring-1 ring-black/10 sm:rounded-3xl [&:fullscreen]:rounded-none"
      >
        {live ? (
          <iframe
            key={demo.id}
            ref={iframeRef}
            src={demoAsset(demo.id, "html")}
            title={`slow-mo-algo 样例：${demo.title}`}
            onLoad={focusDemo}
            className="h-full w-full"
          />
        ) : (
          <>
            <video
              key={demo.id}
              ref={videoRef}
              src={demoAsset(demo.id, "mp4")}
              poster={demoAsset(demo.id, "jpg")}
              muted
              loop
              playsInline
              preload={reduceMotion ? "none" : "auto"}
              aria-hidden="true"
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => setLive(true)}
              className="group absolute inset-0 hidden items-end p-5 text-left md:flex sm:p-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-white py-3 pl-5 pr-6 text-sm font-medium text-stone-900 shadow-lg transition-transform duration-200 group-hover:scale-[1.03]">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
                  <path d="M8 5.14v13.72c0 .9.98 1.45 1.74.97l11.02-6.86a1.15 1.15 0 0 0 0-1.94L9.74 4.17A1.14 1.14 0 0 0 8 5.14z" />
                </svg>
                自己按空格试试
              </span>
            </button>
          </>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div role="tablist" aria-label="样例" className="flex flex-wrap gap-2">
          {demos.map((item, position) => {
            const selected = position === index;
            return (
              <button
                key={item.id}
                ref={(element) => {
                  tabRefs.current[position] = element;
                }}
                id={`skill-demo-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="skill-demo-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setIndex(position)}
                onKeyDown={onTabKey}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  selected ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                {item.title}
                <span className="ml-2 text-xs text-stone-400">{item.topic}</span>
              </button>
            );
          })}
        </div>
        <div className="hidden items-center gap-6 text-sm md:flex">
          {canFullscreen && (
            <button type="button" onClick={openFullscreen} className="text-stone-500 hover:text-stone-900">
              全屏
            </button>
          )}
          <a
            href={demoAsset(demo.id, "html")}
            target="_blank"
            rel="noreferrer"
            className="text-stone-500 hover:text-stone-900"
          >
            新窗口打开 ↗
          </a>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-stone-500">
        <span className="hidden md:inline">
          点画面开始：<Key>空格</Key> 或 <Key>→</Key> 下一个动作，<Key>←</Key> 退回，<Key>P</Key> 自动演完这一句。
        </span>
        <span className="md:hidden">样例网页是按电脑屏幕做的，在电脑上打开这一页，可以自己一步一步按。</span>
      </p>
    </div>
  );
}

function Key({ children }: { children: string }) {
  return (
    <kbd className="mx-0.5 inline-block min-w-[1.75rem] rounded-md bg-stone-100 px-1.5 py-0.5 text-center font-sans text-xs font-medium text-stone-700 ring-1 ring-inset ring-stone-200">
      {children}
    </kbd>
  );
}
