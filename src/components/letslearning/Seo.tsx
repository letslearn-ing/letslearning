import { useEffect } from "react";

const SITE_NAME = "LetsLearning";
const SITE_URL = "https://letslearn.ing";
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;

interface SeoProps {
  title: string;
  description: string;
  path?: string;
  type?: "website" | "article";
  noIndex?: boolean;
  jsonLd?: Record<string, unknown>;
}

function setMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

/** 在客户端路由切换时同步更新标题、分享信息与 canonical。 */
export default function Seo({
  title,
  description,
  path = "/",
  type = "website",
  noIndex = false,
  jsonLd,
}: SeoProps) {
  const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const pageTitle = title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`;
    const url = new URL(path, SITE_URL).href;

    document.title = pageTitle;
    setMeta("name", "description", description);
    setMeta("name", "robots", noIndex ? "noindex,nofollow" : "index,follow");
    setMeta("property", "og:type", type);
    setMeta("property", "og:site_name", SITE_NAME);
    setMeta("property", "og:title", pageTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", DEFAULT_IMAGE);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", pageTitle);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", DEFAULT_IMAGE);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    const scriptId = "ll-page-jsonld";
    document.getElementById(scriptId)?.remove();
    if (jsonLdText) {
      // 构建时写进页面的那份（scripts/postbuild.mjs）换成这份，页面里不留两份；页面自己不带的，构建时那份留着
      document.getElementById("ll-static-jsonld")?.remove();
      const script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      script.text = jsonLdText;
      document.head.appendChild(script);
    }

    return () => document.getElementById(scriptId)?.remove();
  }, [description, jsonLdText, noIndex, path, title, type]);

  return null;
}
