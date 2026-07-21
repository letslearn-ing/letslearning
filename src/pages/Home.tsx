import { useCallback, useEffect, useMemo, useState } from "react";
import Hero from "../components/letslearning/Hero";
import Theater from "../components/letslearning/Theater";
import SeriesSection from "../components/letslearning/SeriesSection";
import VideoGrid from "../components/letslearning/VideoGrid";
import About from "../components/letslearning/About";
import FollowSection from "../components/letslearning/FollowSection";
import { useContent } from "../content/ContentContext";
import type { Video } from "../content/types";

type Filter = string;

export default function Home() {
  const { videosData } = useContent();
  const { videos, featured: featuredBvids } = videosData;

  const [current, setCurrent] = useState<Video>(() => videos[0]);
  const [filter, setFilter] = useState<Filter>("all");

  const featured = useMemo(
    () =>
      featuredBvids
        .map((id) => videos.find((v) => v.bvid === id))
        .filter((v): v is Video => Boolean(v)),
    [videos, featuredBvids]
  );

  const play = useCallback((v: Video) => {
    setCurrent(v);
    document.getElementById("watch")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  // 搜索选中视频时播放
  useEffect(() => {
    const onPlay = (e: Event) => {
      const bvid = (e as CustomEvent<string>).detail;
      const v = videos.find((x) => x.bvid === bvid);
      if (v) play(v);
    };
    window.addEventListener("ll-play-video", onPlay);
    return () => window.removeEventListener("ll-play-video", onPlay);
  }, [play, videos]);

  const browseSeries = useCallback((id: string) => {
    setFilter(id);
    document.getElementById("videos")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <>
      <Hero />
      <Theater current={current} featured={featured} onSelect={setCurrent} />
      <SeriesSection onBrowse={browseSeries} />
      <VideoGrid filter={filter} onFilter={setFilter} onSelect={play} />
      <About />
      <FollowSection />
    </>
  );
}
