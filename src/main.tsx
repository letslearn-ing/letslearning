import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { loadSiteContent } from './content/loaders'
import type { Content } from './content/types'

const container = document.getElementById('root')!

function app(content?: Content) {
  return (
    <StrictMode>
      <BrowserRouter>
        <App initialContent={content} />
      </BrowserRouter>
    </StrictMode>
  )
}

// 首页、视频页、Skill 页在构建时已经把内容写进了 HTML（scripts/postbuild.mjs 预渲染），
// 打开就看得到、不运行 JavaScript 的爬虫也读得到：这里读好内容再接管，不重画一遍。
// 没有预渲染的（本机开发、404、文章页）照旧在浏览器里画；内容读不到时也照旧画，显示“内容加载失败”。
// HTML 是哪一页画的记在 data-prerendered 上：和地址对不上（比如服务器拿首页的 HTML 回应了 /videos）也照旧画，不硬接管
const prerendered = container.dataset.prerendered
const withoutSlash = (pathname: string) => pathname.replace(/\/+$/, '')
if (
  container.firstElementChild &&
  prerendered !== undefined &&
  withoutSlash(prerendered) === withoutSlash(window.location.pathname)
) {
  loadSiteContent().then(
    (content) => hydrateRoot(container, app(content)),
    () => createRoot(container).render(app()),
  )
} else {
  createRoot(container).render(app())
}
