export type SeriesId = string;

export interface Video {
  bvid: string;
  series: SeriesId;
  episode: string;
  title: string;
  subtitle: string;
  duration: string;
  views: number;
  likes: number;
  cover: string;
  fullTitle: string;
  /** sync 脚本新增视频时的待归类标记，带此标记不会在网站上显示 */
  hidden?: boolean;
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

/** 站点级配置（public/content/site.json） */
export interface SiteConfig {
  analytics: {
    /** 访问统计服务：busuanzi = 不蒜子（免费免注册）；none = 关闭统计 */
    provider: "busuanzi" | "none";
  };
}

export interface Content {
  videosData: VideosData;
  articlesData: ArticlesData;
  site: SiteConfig;
}
