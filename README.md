# LetsLearning 网站

LetsLearning 的视频与文章聚合站，线上地址：<https://letslearn.ing>。

## 功能

- 首页：一句话介绍，加上视频、文章、Skill 三个栏目的入口
- 视频页（`/videos/`）：B 站视频按系列列成目录（期号、标题、时长），点一期在站内弹出播放器
- Skill 页（`/skill/`）：slow-mo-algo（把算法题做成按空格一步一步演示的讲解网页的 Agent Skill）的介绍页：自动播放的预览、能直接在页面里按空格的两个样例、流程、安装和使用；下载指向 GitHub Release
- Markdown 文章、分类目录、上一篇/下一篇、图片放大与文章评论（文章目录为空时，导航、首页和文章页都不显示文章；2026-12 文章在重新整理）
- 视频标题、文章元数据及文章正文全文搜索
- 极简样式：只有一种白底黑字的样式，没有主题切换、没有动画特效，使用系统字体
- 文章页是文档式布局：左边目录，右边正文
- 响应式布局：手机、平板上重新排版；电脑上默认版心最宽 1024px。导航右边的“加宽”（1024 以上才显示）换成宽版：版心一直随窗口变宽（1280 宽时 1178、1920 宽时 1632、2560 宽时 2016），视频卡片一行三张、超宽屏四张；访客的选择记在本机（localStorage 的 `ll-layout`）
- 每页独立的标题、简介、Open Graph、JSON-LD，sitemap 和 robots
- 每一期视频自己的页面 `/videos/BV号/`：介绍（`src/content/video-intros.md`）、点了才加载的播放器、上一期下一期、VideoObject 和面包屑结构化数据；视频页的卡片链到它，直接点照旧弹出播放器
- 预渲染：首页、视频页、每一期的页面、Skill 页的正文在构建时写进 HTML，打开就看得到，不运行 JavaScript 的爬虫（多数 AI 爬虫）也读得到；浏览器读好内容后接管（hydrate），不重画
- GitHub Pages 自动构建与发布
- B 站视频数据/封面同步（空间接口被风控时自动改用 B 站搜索；每周一由 `.github/workflows/sync-videos.yml` 自动跑一次，有变化就提交回 main 并重新发布）和不蒜子访问统计
- 基于 Giscus + GitHub Discussions 的无服务器评论区

## 技术栈

- React 19 + TypeScript
- Vite 7
- Tailwind CSS 3
- React Markdown + GFM
- React Router
- Giscus + GitHub Discussions

## 本地开发

需要 Node.js **22.22 或更高版本**。

```bash
npm ci
npm run dev
```

默认地址为 <http://localhost:3000>。

## 质量检查

```bash
# 内容文件、图片、内链和数据一致性
npm run validate-content

# TypeScript/React/无障碍规则
npm run lint

# Node 内置测试
npm test

# 完整执行 lint、测试和生产构建
npm run check
```

生产构建：

```bash
npm run build
npm run preview
```

构建过程会：

1. 校验全部内容数据和资源引用；
2. 执行 TypeScript 与 Vite 构建；
3. 用 `vite build --ssr` 把 `src/entry-server.ts` 打包到 `dist-ssr/`（只在构建时用，不发布）；
4. 为首页、视频页、每一期视频、Skill 页、文章目录及每篇文章生成可直达的静态 HTML，首页、视频页、每一期视频、Skill 页用 `dist-ssr/` 把正文预渲染进去；
5. 生成 `404.html`、`robots.txt`、`sitemap.xml` 和 JSON-LD；
6. 验证构建产物中的路由、元数据、预渲染的正文和资源路径。

只在浏览器里才有的东西（访问统计、“加宽”按钮的状态、全屏按钮、系统的“减少动态效果”）在预渲染的 HTML 里按默认画，浏览器接管以后再更新（`useSyncExternalStore`，见 `src/hooks/useInBrowser.ts`）；新写组件时，渲染过程中不要直接读 `window`、`document`、`localStorage`，不然构建时会出错，或者浏览器接管时和预渲染的对不上。

## 目录

```text
src/
├── components/letslearning/  站点组件
├── content/                  内容类型、加载器与 Context；skill.ts 是 Skill 页的数据（版本号、下载地址、样例）；
│                             video-intros.md 是每一期的介绍，videoMeta.ts、siteMeta.ts 生成每一期和首页的标题、简介、结构化数据
├── hooks/                    交互 Hook
├── pages/                    首页、视频页、Skill 页、文章页与 404
└── entry-server.ts           构建时预渲染用：在 Node 里把一页画成 HTML
public/
├── content/                  视频 JSON、文章索引和 Markdown
├── covers/                   1280px 本地视频封面
├── covers-small/             640px 响应式小封面
├── article-assets/           正文图片
└── skill/slow-mo-algo/       Skill 页的样例网页、预览视频和封面图（skill-demos.mjs 生成，不手改）
scripts/
├── sync-videos.mjs           同步 B 站数据与优化封面
├── skill-demos.mjs           用 slow-mo-algo 仓库生成 Skill 页的样例和预览
├── validate-content.mjs      内容一致性检查
├── postbuild.mjs             生成静态入口（预渲染正文）和 SEO 文件
└── verify-build.mjs          构建产物验证
```

内容维护方法见 [`内容更新指南.md`](./内容更新指南.md)。

## 部署

推送到 `main` 分支后，`.github/workflows/deploy.yml` 会依次执行依赖安装、lint、测试、构建验证和 GitHub Pages 发布。文章评论由 Giscus 写入当前仓库的 GitHub Discussions，不需要自建 API、数据库或服务器。

站点使用自定义域名 `letslearn.ing`，构建资源固定从域名根路径加载。若要改成 GitHub Pages 仓库子路径部署，需要同步调整 Vite base、路由和静态入口生成逻辑。
