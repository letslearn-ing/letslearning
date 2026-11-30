import { useRef } from "react";
import { createPortal } from "react-dom";
import { useContent } from "../../content/ContentContext";
import type { Video } from "../../content/types";
import { useDialog } from "../../hooks/useDialog";

interface Props {
  video: Video;
  onClose: () => void;
}

/** 站内播放：点了哪一期就弹出 B 站播放器；Esc、点外面或“关闭”都能关。 */
export default function PlayerModal({ video, onClose }: Props) {
  const { videosData } = useContent();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useDialog({ open: true, onClose, containerRef: dialogRef, initialFocusRef: closeRef });

  const seriesName = videosData.series.find((series) => series.id === video.series)?.name ?? "";

  return createPortal(
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`播放：${video.fullTitle}`}
      tabIndex={-1}
    >
      {/* 点外面关闭 */}
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-black/95"
        aria-label="关闭播放"
        tabIndex={-1}
        onClick={onClose}
      />
      {/* 宽度同时受高度限制，矮屏幕上播放器也不会超出 */}
      <div className="relative w-full max-w-[min(64rem,calc((100vh_-_9rem)*16/9))]">
        <div className="flex items-center justify-between gap-4 pb-3 text-sm text-white/70">
          <span className="truncate">{[seriesName, video.episode].filter(Boolean).join(" · ")}</span>
          <button ref={closeRef} type="button" onClick={onClose} className="shrink-0 hover:text-white">
            关闭 ✕
          </button>
        </div>
        <div className="relative aspect-video bg-black">
          <iframe
            key={video.bvid}
            src={`https://player.bilibili.com/player.html?bvid=${video.bvid}&autoplay=1&high_quality=1&danmaku=0`}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            title={video.fullTitle}
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <h2 className="min-w-0 text-base font-medium text-white">{video.title}</h2>
          <a
            href={`https://www.bilibili.com/video/${video.bvid}`}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 text-sm text-white/70 hover:text-white"
          >
            在 B 站打开 ↗
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
}
