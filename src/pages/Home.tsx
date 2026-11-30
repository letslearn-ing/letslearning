import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import Hero from "../components/letslearning/Hero";
import Theater from "../components/letslearning/Theater";
import VideoGrid from "../components/letslearning/VideoGrid";
import About from "../components/letslearning/About";
import FollowSection from "../components/letslearning/FollowSection";
import Seo from "../components/letslearning/Seo";
import { useContent } from "../content/ContentContext";
import type { Video } from "../content/types";

interface HomeLocationState {
  playBvid?: string;
}

function preferredScrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export default function Home() {
  const { videosData } = useContent();
  const { videos, featured: featuredBvids } = videosData;
  const location = useLocation();
  const navigate = useNavigate();
  const requestedBvid = (location.state as HomeLocationState | null)?.playBvid;
  const requestedVideo = videos.find((video) => video.bvid === requestedBvid);

  const [current, setCurrent] = useState<Video | null>(() => requestedVideo ?? videos[0] ?? null);
  const [playerActive, setPlayerActive] = useState(Boolean(requestedVideo));

  const featured = useMemo(
    () =>
      featuredBvids
        .map((id) => videos.find((video) => video.bvid === id))
        .filter((video): video is Video => Boolean(video)),
    [videos, featuredBvids]
  );

  const play = useCallback((video: Video) => {
    setCurrent(video);
    setPlayerActive(true);
    document.getElementById("watch")?.scrollIntoView({ behavior: preferredScrollBehavior(), block: "start" });
  }, []);

  // 搜索里选了视频：在首页时直接播放
  useEffect(() => {
    const onPlay = (event: Event) => {
      const bvid = (event as CustomEvent<string>).detail;
      const video = videos.find((item) => item.bvid === bvid);
      if (video) play(video);
    };
    window.addEventListener("ll-play-video", onPlay);
    return () => window.removeEventListener("ll-play-video", onPlay);
  }, [play, videos]);

  // 从别的页面搜索视频跳过来：滚到播放器
  useEffect(() => {
    if (!requestedVideo) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("watch")?.scrollIntoView({ behavior: preferredScrollBehavior(), block: "start" });
      navigate("/", { replace: true, state: null });
    });
    return () => cancelAnimationFrame(frame);
  }, [navigate, requestedVideo]);

  // 从别的页面点导航里的“视频”“关于”（/#videos、/#about）过来：滚到那一节
  useEffect(() => {
    if (!location.hash) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.hash]);

  if (!current) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-24 text-sm text-neutral-500 sm:px-6">
        <Seo title="LetsLearning · 把复杂，讲清楚" description="编程知识、原理科普与实用工具，从 0 开始，一步一步。" />
        暂时没有可播放的视频。
      </section>
    );
  }

  return (
    <>
      <Seo
        title="LetsLearning · 把复杂，讲清楚"
        description="编程知识、原理科普与实用工具，从 0 开始，一步一步。"
        path="/"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "LetsLearning",
          url: "https://letslearn.ing/",
        }}
      />
      <Hero />
      <Theater
        current={current}
        featured={featured}
        active={playerActive}
        onActivate={() => setPlayerActive(true)}
        onSelect={play}
      />
      <VideoGrid onSelect={play} playingBvid={playerActive ? current.bvid : null} />
      <About />
      <FollowSection />
    </>
  );
}
