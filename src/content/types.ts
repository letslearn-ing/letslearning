export type SeriesId = string;

export interface Video {
  bvid: string;
  series: SeriesId;
  episode: string;
  title: string;
  subtitle: string;
  duration: string;
  /** B 站的发布时间（北京时间，如 2026-11-30T10:30:00+08:00），同步脚本写；每期页面的结构化数据要用 */
  pubdate?: string;
  views: number;
  likes: number;
  cover: string;
  fullTitle: string;
  /** sync 脚本新增视频时的待归类标记，带此标记不会在网站上显示 */
  hidden?: boolean;
  /** 新视频自动上架时标题是从 B 站标题拆的（scripts/video-title.mjs）；改过标题以后删掉 */
  autoTitle?: boolean;
}

export interface Series {
  id: SeriesId;
  name: string;
  desc: string;
}

export interface Profile {
  fansValue: string;
  fansUnit: string;
  fansLabel: string;
}

export interface VideosData {
  profile: Profile;
  series: Series[];
  featured: string[];
  videos: Video[];
}

export interface ArticleMeta {
  slug: string;
  category: string;
  order: number;
  title: string;
  excerpt: string;
  minutes: number;
  file: string;
}

export interface ArticlesData {
  categories: string[];
  articles: ArticleMeta[];
}

export interface GiscusCommentsConfig {
  provider: "giscus";
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
}

export interface DisabledCommentsConfig {
  provider: "none";
}

/** 站点级配置（public/content/site.json） */
export interface SiteConfig {
  analytics: {
    /** 访问统计服务：busuanzi = 不蒜子（免费免注册）；none = 关闭统计 */
    provider: "busuanzi" | "none";
  };
  /** 评论存储在 GitHub Discussions，无需自建后端。 */
  comments: GiscusCommentsConfig | DisabledCommentsConfig;
}

export interface Content {
  videosData: VideosData;
  articlesData: ArticlesData;
  site: SiteConfig;
}
