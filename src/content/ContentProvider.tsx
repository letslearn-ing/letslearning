import { useEffect, useState, type ReactNode } from "react";
import { ContentContext, type ContentState } from "./ContentContext";
import { loadSiteContent } from "./loaders";
import type { Content } from "./types";

interface Props {
  children: ReactNode;
  /** 构建时预渲染、浏览器接管预渲染的页面时，内容已经读好了，直接用，不再读一遍 */
  initialContent?: Content;
}

export default function ContentProvider({ children, initialContent }: Props) {
  const [state, setState] = useState<ContentState>({ content: initialContent ?? null, error: null });

  useEffect(() => {
    if (initialContent) return;
    let active = true;

    loadSiteContent()
      .then((content) => {
        if (active) setState({ content, error: null });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setState({
          content: null,
          error: error instanceof Error ? error.message : "内容加载失败",
        });
      });

    return () => {
      active = false;
    };
  }, [initialContent]);

  return <ContentContext.Provider value={state}>{children}</ContentContext.Provider>;
}
