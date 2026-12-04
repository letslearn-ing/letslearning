/**
 * B 站视频同步脚本
 * 用法：npm run sync-videos
 *
 * 做的事：
 *  1. 从 B 站 API 拉取 UP 主空间的最新视频列表（WBI 签名）；
 *     空间接口被风控拦下时（HTTP 412 / -352），改用 B 站搜索 UP 主名字，再按空间 ID 过滤
 *  2. 已存在的视频：只更新 views / likes / duration 等统计数据（发布时间 pubdate 没有的补上），人工精修的
 *     title / subtitle / episode / series 保持不变
 *  3. 新视频：是“从0开始的C++算法课”或“从0开始的AI原理课”的一期（标题里有系列名和期号）的，直接上网站，
 *     标题从 B 站标题里拆（scripts/video-title.mjs，作者 2026-12-04 定的），带 autoTitle: true，改过标题以后删掉它；
 *     别的（宣传片、别的视频、以后的新系列）追加到列表并标记 hidden: true（不会显示在网站上），
 *     待你在 videos.json 中补全系列与标题、去掉 hidden 后才会上线
 *  4. 自动下载新视频封面到 public/covers/
 *  5. 同步粉丝数
 */

import { createHash } from "node:crypto";
import { readFile, writeFile, access, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyNewVideo } from "./video-title.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const VIDEOS_JSON = path.join(ROOT, "public/content/videos.json");
const COVERS_DIR = path.join(ROOT, "public/covers");
const SMALL_COVERS_DIR = path.join(ROOT, "public/covers-small");

const MID = 25488437; // UP 主空间 ID
const UP_NAME = "LetsLearning"; // 空间接口被拦时，用这个名字在 B 站搜索
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

/* ---------- WBI 签名 ---------- */
const MIXIN_KEY_ENC_TAB = [
  46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49,
  33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40,
  61, 26, 17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11,
  36, 20, 34, 44, 52,
];

async function getWbiKeys() {
  const json = await fetchJSON(
    "https://api.bilibili.com/x/web-interface/nav",
    "https://www.bilibili.com"
  );
  const { img_url, sub_url } = json.data.wbi_img;
  const pick = (u) => u.split("/").pop().split(".")[0];
  const orig = pick(img_url) + pick(sub_url);
  return MIXIN_KEY_ENC_TAB.map((i) => orig[i]).join("").slice(0, 32);
}

function signParams(params, mixinKey) {
  const wts = Math.floor(Date.now() / 1000);
  const all = { ...params, wts };
  const query = Object.keys(all)
    .sort()
    .map((k) => `${k}=${encodeURIComponent(String(all[k]).replace(/[!'()*]/g, ""))}`)
    .join("&");
  const wRid = createHash("md5").update(query + mixinKey).digest("hex");
  return `${query}&w_rid=${wRid}`;
}

/* ---------- B 站 API ---------- */
// 浏览器访问 B 站时会先拿到设备标识 buvid3 / buvid4（cookie）；不带它，接口容易直接返回 HTTP 412
let COOKIE = "";
async function initCookie() {
  try {
    const res = await fetch("https://api.bilibili.com/x/frontend/finger/spi", { headers: { "User-Agent": UA } });
    const json = await res.json();
    if (json.code === 0 && json.data?.b_3) {
      COOKIE = `buvid3=${json.data.b_3}; buvid4=${encodeURIComponent(json.data.b_4 ?? "")}`;
    }
  } catch {
    // 拿不到也照常请求
  }
}

/** 统一请求封装：处理风控/非 JSON 响应，给出可读错误 */
async function fetchJSON(url, referer) {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Referer: referer, ...(COOKIE ? { Cookie: COOKIE } : {}) },
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(
      `B 站返回了非 JSON 内容（HTTP ${res.status}），大概率是接口风控。\n` +
        `  建议：稍后再试，或换一个网络环境（家庭宽带通常没问题，机房/代理 IP 容易被拦）。`
    );
  }
  return json;
}

async function fetchSpaceVideos(mixinKey) {
  const all = [];
  let page = 1;
  for (;;) {
    const qs = signParams({ mid: MID, ps: 30, pn: page, order: "pubdate" }, mixinKey);
    const json = await fetchJSON(
      `https://api.bilibili.com/x/space/wbi/arc/search?${qs}`,
      `https://space.bilibili.com/${MID}`
    );
    if (json.code !== 0) throw new Error(`B 站接口返回错误：${json.code} ${json.message}`);
    const vlist = json.data.list.vlist;
    all.push(...vlist);
    const total = json.data.page.count;
    if (all.length >= total || vlist.length === 0) break;
    page += 1;
    await new Promise((r) => setTimeout(r, 500));
  }
  return all;
}

/** 去掉搜索结果标题里的高亮标签和 HTML 转义 */
function plainText(html) {
  return String(html ?? "")
    .replace(/<[^>]+>/g, "")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
}

/** 备用：在 B 站搜索 UP 主名字，只留空间 ID 是 MID 的视频（搜索结果可能比空间晚几小时收录新视频） */
async function searchUpVideos(mixinKey) {
  const found = new Map();
  for (let page = 1; page <= 20; page += 1) {
    const qs = signParams({ search_type: "video", keyword: UP_NAME, order: "pubdate", page, page_size: 50 }, mixinKey);
    const json = await fetchJSON(
      `https://api.bilibili.com/x/web-interface/wbi/search/type?${qs}`,
      "https://search.bilibili.com/"
    );
    if (json.code !== 0) throw new Error(`B 站搜索接口返回错误：${json.code} ${json.message}`);
    const result = json.data?.result ?? [];
    for (const item of result) {
      if (item.mid !== MID) continue;
      found.set(item.bvid, {
        bvid: item.bvid,
        title: plainText(item.title),
        play: item.play,
        pic: typeof item.pic === "string" && item.pic.startsWith("//") ? `https:${item.pic}` : item.pic,
      });
    }
    if (result.length < 50) break;
    await new Promise((r) => setTimeout(r, 800));
  }
  return [...found.values()];
}

async function fetchVideoDetail(bvid) {
  const json = await fetchJSON(
    `https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`,
    "https://www.bilibili.com"
  );
  if (json.code !== 0) throw new Error(`获取 ${bvid} 详情失败：${json.code}`);
  return json.data;
}

async function fetchFans() {
  try {
    const json = await fetchJSON(
      `https://api.bilibili.com/x/relation/stat?vmid=${MID}`,
      "https://www.bilibili.com"
    );
    if (json.code === 0) return json.data.follower;
  } catch {}
  return null;
}

async function fileExists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function downloadCoverVariant(source, bvid, directory, transform) {
  const file = path.join(directory, `${bvid}.jpg`);
  if (await fileExists(file)) return false;

  const candidates = [`${source}${transform}`, source];
  let response = null;
  for (const candidate of candidates) {
    const result = await fetch(candidate, {
      headers: { "User-Agent": UA, Referer: "https://www.bilibili.com" },
    });
    if (result.ok) {
      response = result;
      break;
    }
  }
  if (!response) throw new Error(`封面下载失败：${bvid}`);
  await mkdir(directory, { recursive: true });
  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  return true;
}

async function downloadCover(url, bvid) {
  const source = url.replace("http://", "https://");
  // 1280px 用于剧场大图，640px 由卡片和搜索结果通过 srcset 按需加载。
  const downloaded = await Promise.all([
    downloadCoverVariant(source, bvid, COVERS_DIR, "@1280w_720h_1c.jpg"),
    downloadCoverVariant(source, bvid, SMALL_COVERS_DIR, "@640w_360h_1c.jpg"),
  ]);
  return downloaded.some(Boolean);
}

function fmtDuration(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** B 站的发布时间（Unix 秒）→ 北京时间，如 "2026-11-30T10:30:00+08:00"（每期页面的结构化数据要用） */
function fmtPubdate(sec) {
  return `${new Date((sec + 8 * 3600) * 1000).toISOString().slice(0, 19)}+08:00`;
}

function fmtFans(n) {
  if (n >= 10000) return { fansValue: (n / 10000).toFixed(1), fansUnit: "万" };
  return { fansValue: String(n), fansUnit: "" };
}

/* ---------- 主流程 ---------- */
async function main() {
  console.log("读取现有 videos.json …");
  const data = JSON.parse(await readFile(VIDEOS_JSON, "utf-8"));
  const existing = new Map(data.videos.map((v) => [v.bvid, v]));

  await initCookie();
  console.log("获取 WBI 密钥 …");
  const mixinKey = await getWbiKeys();

  console.log(`拉取空间视频列表（mid=${MID}）…`);
  let list;
  try {
    list = await fetchSpaceVideos(mixinKey);
  } catch (error) {
    console.warn(`  空间视频列表拿不到（${error.message.split("\n")[0]}）`);
    console.log(`  改用 B 站搜索“${UP_NAME}”，只留空间 ID 是 ${MID} 的视频 …`);
    list = await searchUpVideos(mixinKey);
  }
  console.log(`  共 ${list.length} 个视频`);

  let updated = 0;
  let added = 0;
  const addedList = [];
  const publishedList = [];
  const newEntries = [];

  for (const item of list) {
    const bvid = item.bvid;
    const old = existing.get(bvid);
    // 列表接口数据不全，逐个取详情拿精确统计
    let detail = null;
    try {
      detail = await fetchVideoDetail(bvid);
      await new Promise((r) => setTimeout(r, 250));
    } catch (e) {
      console.warn(`  [跳过] ${bvid}：${e.message}`);
      if (!old) continue;
    }

    const views = detail?.stat?.view ?? item.play ?? old?.views ?? 0;
    const likes = detail?.stat?.like ?? old?.likes ?? 0;
    const duration = detail?.duration ? fmtDuration(detail.duration) : old?.duration ?? "00:00";
    const pubdate = detail?.pubdate ? fmtPubdate(detail.pubdate) : old?.pubdate;
    const fullTitle = detail?.title ?? item.title ?? old?.fullTitle ?? "";
    const pic = detail?.pic ?? item.pic;

    const isNew = !old;
    if (isNew) {
      // 系列的一期：直接上网站（标题从 B 站标题拆）；别的先藏着
      const auto = classifyNewVideo(fullTitle);
      const entry = {
        bvid,
        series: auto?.series ?? "__pending__",
        episode: auto?.episode ?? "待归类",
        title: auto?.title ?? fullTitle,
        subtitle: auto?.subtitle ?? "",
        duration,
        ...(pubdate ? { pubdate } : {}),
        views,
        likes,
        cover: `covers/${bvid}.jpg`,
        fullTitle,
        ...(auto ? { autoTitle: true } : { hidden: true }),
      };
      newEntries.push(entry);
      existing.set(bvid, entry);
      added += 1;
      if (auto) publishedList.push(`${auto.episode} ${auto.title}（${auto.subtitle}）`);
      else addedList.push(fullTitle);
    } else {
      if (old.views !== views || old.likes !== likes || old.duration !== duration) {
        old.views = views;
        old.likes = likes;
        old.duration = duration;
        updated += 1;
      }
      if (pubdate && old.pubdate !== pubdate) {
        // 放在 duration 后面，和新视频的顺序一样
        const entries = Object.entries(old).filter(([key]) => key !== "pubdate");
        const at = entries.findIndex(([key]) => key === "duration") + 1;
        entries.splice(at, 0, ["pubdate", pubdate]);
        for (const key of Object.keys(old)) delete old[key];
        Object.assign(old, Object.fromEntries(entries));
        updated += 1;
      }
    }

    if (pic) {
      try {
        const got = await downloadCover(pic, bvid);
        if (got) console.log(`  [封面] 已下载 ${bvid}.jpg`);
      } catch (e) {
        console.warn(`  [封面失败] ${bvid}：${e.message}`);
      }
    }
  }

  // 新视频按发布时间从早到晚加在最后（B 站的列表是新的在前），同一个系列里期号就是按顺序的
  newEntries.sort((a, b) => (a.pubdate ?? "").localeCompare(b.pubdate ?? ""));
  data.videos.push(...newEntries);

  // 同步粉丝数
  const fans = await fetchFans();
  if (fans) {
    const f = fmtFans(fans);
    data.profile = { ...data.profile, ...f };
    console.log(`粉丝数已同步：${f.fansValue}${f.fansUnit}`);
  }

  await writeFile(VIDEOS_JSON, JSON.stringify(data, null, 2) + "\n", "utf-8");

  console.log("\n完成：");
  console.log(`  更新统计数据：${updated} 个`);
  console.log(`  新增视频：${added} 个`);
  if (publishedList.length) {
    console.log("  新视频已上网站（标题从 B 站标题拆的；要改就改 videos.json 里的 title、subtitle，再删掉 autoTitle）：");
    for (const t of publishedList) console.log(`    - ${t}`);
  }
  if (addedList.length) {
    console.log("  这些新视频不是哪个系列的一期，标了 hidden，不会显示在网站上。请在 videos.json 中补全后上线：");
    for (const t of addedList) console.log(`    - ${t}`);
  }
  // 在 GitHub Actions 里跑的时候，把结果写进这次运行的摘要页
  if (process.env.GITHUB_STEP_SUMMARY) {
    const lines = [
      `更新统计数据：${updated} 个；新视频：${added} 个`,
      ...publishedList.map((t) => `- 已上网站（标题自动拆的）：${t}`),
      ...addedList.map((t) => `- 没上网站（不是哪个系列的一期）：${t}`),
    ];
    await writeFile(process.env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`, { flag: "a" });
  }
}

main().catch((e) => {
  console.error("同步失败：", e.message);
  process.exit(1);
});
