import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import PlayerModal from "../components/letslearning/PlayerModal";
import VideoList from "../components/letslearning/VideoList";
import Seo from "../components/letslearning/Seo";
import { useContent } from "../content/ContentContext";
import type { Video } from "../content/types";

interface HomeLocationState {
  playBvid?: string;
}

export default function VideosPage() {
  const { videosData } = useContent();
  const { videos } = videosData;
  const location = useLocation();
  const navigate = useNavigate();
  const requestedBvid = (location.state as HomeLocationState | null)?.playBvid;

  // 从别的页面搜索视频跳过来时，直接打开那一期
  const [playing, setPlaying] = useState<Video | null>(
    () => videos.find((video) => video.bvid === requestedBvid) ?? null
  );
  const closePlayer = useCallback(() => setPlaying(null), []);

  // 用过就清掉跳转带来的状态，刷新页面时不会再弹出来
  useEffect(() => {
    if (requestedBvid) navigate("/videos", { replace: true, state: null });
  }, [navigate, requestedBvid]);

  // 在视频页的搜索里选了视频
  useEffect(() => {
    const onPlay = (event: Event) => {
      const video = videos.find((item) => item.bvid === (event as CustomEvent<string>).detail);
      if (video) setPlaying(video);
    };
    window.addEventListener("ll-play-video", onPlay);
    return () => window.removeEventListener("ll-play-video", onPlay);
  }, [videos]);

  return (
    <>
      <Seo
        title="视频"
        description={`LetsLearning 的全部视频：${videosData.series.map((series) => series.name).join("、")}，点一期在站内播放。`}
        path="/videos/"
      />
      <section className="mx-auto max-w-5xl px-4 pt-14 sm:px-6 sm:pt-20">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">视频</h1>
        <p className="mt-3 text-sm text-neutral-500">点一期即可在站内播放。</p>
      </section>
      {videos.length > 0 ? (
        <VideoList onPlay={setPlaying} />
      ) : (
        <p className="mx-auto mt-16 max-w-5xl px-4 text-sm text-neutral-500 sm:px-6">暂时没有视频。</p>
      )}
      {playing && <PlayerModal video={playing} onClose={closePlayer} />}
    </>
  );
}
