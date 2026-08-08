import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import Hero from "../components/letslearning/Hero";
import Theater from "../components/letslearning/Theater";
import SeriesSection from "../components/letslearning/SeriesSection";
import VideoGrid from "../components/letslearning/VideoGrid";
import About from "../components/letslearning/About";
import FollowSection from "../components/letslearning/FollowSection";
import Seo from "../components/letslearning/Seo";
import { useContent } from "../content/ContentContext";
import type { Video } from "../content/types";

type Filter = string;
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
  const [filter, setFilter] = useState<Filter>("all");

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

  const selectInTheater = useCallback((video: Video) => {
    setCurrent(video);
    setPlayerActive(true);
  }, []);

  useEffect(() => {
    const onPlay = (event: Event) => {
      const bvid = (event as CustomEvent<string>).detail;
      const video = videos.find((item) => item.bvid === bvid);
      if (video) play(video);
    };
    window.addEventListener("ll-play-video", onPlay);
    return () => window.removeEventListener("ll-play-video", onPlay);
  }, [play, videos]);

  useEffect(() => {
    if (!requestedVideo) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("watch")?.scrollIntoView({ behavior: preferredScrollBehavior(), block: "start" });
      navigate("/", { replace: true, state: null });
    });
    return () => cancelAnimationFrame(frame);
  }, [navigate, requestedVideo]);

  const browseSeries = useCallback((id: string) => {
    setFilter(id);
    document.getElementById("videos")?.scrollIntoView({ behavior: preferredScrollBehavior(), block: "start" });
  }, []);

  if (!current) {
    return (
      <section className="flex min-h-[70svh] items-center justify-center px-6 text-center">
        <Seo
          title="LetsLearning · 把复杂，讲清楚"
          description="编程知识、原理科普与实用工具，从 0 开始，一步一步。"
        />
        <p className="t-70">暂时没有可播放的视频。</p>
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
        onSelect={selectInTheater}
      />
      <SeriesSection onBrowse={browseSeries} />
      <VideoGrid filter={filter} onFilter={setFilter} onSelect={play} />
      <About />
      <FollowSection />
    </>
  );
}
