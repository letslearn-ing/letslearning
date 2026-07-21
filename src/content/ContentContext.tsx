import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { ArticlesData, Content, SiteConfig, VideosData } from "./types";

interface ContentState {
  content: Content | null;
  error: string | null;
}

const ContentContext = createContext<ContentState>({ content: null, error: null });

/** markdown 正文缓存（slug -> markdown 文本） */
const mdCache = new Map<string, string>();
const mdPending = new Map<string, Promise<string>>();

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`加载失败：${path}（${res.status}）`);
  return res.json() as Promise<T>;
}

/** 按需加载单篇文章正文（带缓存与去重） */
export function loadArticleMarkdown(slug: string, file: string): Promise<string> {
  const hit = mdCache.get(slug);
  if (hit) return Promise.resolve(hit);
  const pending = mdPending.get(slug);
  if (pending) return pending;
  const p = fetch(`content/articles/${file}`)
    .then((r) => {
      if (!r.ok) throw new Error(`文章加载失败（${r.status}）`);
      return r.text();
    })
    .then((text) => {
      mdCache.set(slug, text);
      mdPending.delete(slug);
      return text;
    })
    .catch((e) => {
      mdPending.delete(slug);
      throw e;
    });
  mdPending.set(slug, p);
  return p;
}

/** 预加载全部文章正文（用于全文搜索），返回 slug -> 文本 */
export async function loadAllMarkdown(data: ArticlesData): Promise<Map<string, string>> {
  await Promise.all(data.articles.map((a) => loadArticleMarkdown(a.slug, a.file).catch(() => "")));
  return mdCache;
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ContentState>({ content: null, error: null });
  const started = useRef(false);

  const load = useCallback(async () => {
    try {
      const [videosData, articlesData, site] = await Promise.all([
        fetchJson<VideosData>("content/videos.json"),
        fetchJson<ArticlesData>("content/articles/index.json"),
        // site.json 是可选配置，缺失时退回默认（不影响主内容加载）
        fetchJson<SiteConfig>("content/site.json").catch(() => ({
          analytics: { provider: "none" as const },
        })),
      ]);
      // 过滤掉 sync 脚本新增的待归类视频（hidden 标记）
      const visible = videosData.videos.filter((v) => !v.hidden);
      setState({
        content: { videosData: { ...videosData, videos: visible }, articlesData, site },
        error: null,
      });
    } catch (e) {
      setState({ content: null, error: e instanceof Error ? e.message : "内容加载失败" });
    }
  }, []);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    load();
  }, [load]);

  return <ContentContext.Provider value={state}>{children}</ContentContext.Provider>;
}

export function useContent(): Content {
  const { content, error } = useContext(ContentContext);
  if (error) throw new Error(error);
  if (!content) throw new Error("内容尚未加载");
  return content;
}

export function useContentState(): ContentState {
  return useContext(ContentContext);
}
