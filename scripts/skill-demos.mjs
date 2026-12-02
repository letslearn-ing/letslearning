// Skill 页（/skill/）用的样例：拿 slow-mo-algo 仓库里的两个完整样例生成讲解网页，放到 public/skill/slow-mo-algo/。
//
// 用法：node scripts/skill-demos.mjs [slow-mo-algo 仓库的路径，默认 ../slow-mo-algo] [--video]
//   --video  再用本机的 Chrome 录两段预览（自动演几句），用 ffmpeg 做成 mp4 和封面图（要装 Chrome 和 ffmpeg）
//
// 网站上的样例和 skill 生成的网页只差两处：
// 1. 去掉嵌进去的 Noto Sans SC（17.7 MB，占了 25 MB 里的大头），中文用访客电脑上的系统字体，网页约 3 MB；
//    其余字体（得意黑、Instrument Sans、JetBrains Mono）照旧原样嵌着，都是 SIL OFL 1.1。
// 2. 加 <meta name="robots" content="noindex">：样例在 Skill 页里看，不单独进搜索引擎。
// 播放器开头的 MIT 声明原样保留。发新版本时：改 src/content/skill.ts，再跑一遍本脚本（带 --video）。
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public/skill/slow-mo-algo");
const args = process.argv.slice(2);
const withVideo = args.includes("--video");
const repo = path.resolve(args.find((arg) => !arg.startsWith("--")) ?? path.join(ROOT, "../slow-mo-algo"));
const skill = path.join(repo, "skills/slow-mo-algo");

// id：网站上的文件名；clip：预览录哪几句（从 1 数，含两头）；poster：封面图取第一句开始后的第几下
const DEMOS = [
  { id: "shortest-path", example: "example-graph", clip: [31, 32], poster: 5 },
  { id: "climbing-stairs", example: "example", clip: [29, 31], poster: 4 },
];

const fail = (message) => {
  console.error(`[错误] ${message}`);
  process.exit(1);
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mb = (file) => (statSync(file).size / 1024 / 1024).toFixed(1);

if (!existsSync(path.join(skill, "SKILL.md"))) fail(`找不到 ${skill}/SKILL.md：第一个参数给 slow-mo-algo 仓库的路径`);
const version = readFileSync(path.join(skill, "SKILL.md"), "utf8").match(/^\s+version:\s*"?([\d.]+)"?\s*$/m)?.[1];
if (!version) fail("SKILL.md 里没有 metadata.version");
const tag = spawnSync("git", ["-C", repo, "describe", "--tags", "--exact-match"], { encoding: "utf8" }).stdout.trim();
if (tag !== `v${version}`) console.warn(`[注意] slow-mo-algo 仓库现在不在 v${version} 标签上（${tag || "没有标签"}）：样例应该用发布了的版本生成`);
const siteVersion = readFileSync(path.join(ROOT, "src/content/skill.ts"), "utf8").match(/VERSION = "([\d.]+)"/)?.[1];
if (siteVersion !== version) console.warn(`[注意] src/content/skill.ts 写的是 ${siteVersion}，skill 是 ${version}：记得一起改`);

mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(path.join(os.tmpdir(), "skill-demos-"));
try {
  // ---------- 生成网页 ----------
  for (const demo of DEMOS) {
    const raw = path.join(tmp, `${demo.id}-full.html`);
    const lesson = path.join(skill, "references", demo.example, "lesson.json");
    // build.py 先跑全部检查（对拍、trace、分镜……），不通过就不生成；-B 不在 skill 文件夹里留 __pycache__
    const built = spawnSync("python3", ["-I", "-B", path.join(skill, "scripts/build.py"), lesson, "-o", raw], {
      encoding: "utf8",
      env: { ...process.env, TMPDIR: tmp, TEMP: tmp, TMP: tmp },
    });
    if (built.status !== 0 || !existsSync(raw)) fail(`${demo.id} 没生成出来：\n${built.stdout}${built.stderr}`);

    let html = readFileSync(raw, "utf8");
    const notoFace = /@font-face\{font-family:"Noto Sans SC";src:url\(data:font\/ttf;base64,[A-Za-z0-9+/=]+\) format\("truetype"\);[^}]*\}\n?/;
    if (!notoFace.test(html)) fail(`${demo.id}：没找到嵌进去的 Noto Sans SC（skill 的打包方式变了？）`);
    html = html.replace(notoFace, "");
    if (!html.includes('<meta name="viewport"')) fail(`${demo.id}：网页的 head 和预想的不一样`);
    html = html.replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"');
    if (!html.includes("MIT License")) fail(`${demo.id}：网页里没有 MIT 声明`);
    const file = path.join(OUT, `${demo.id}.html`);
    writeFileSync(file, html, "utf8");
    console.log(`${demo.id}.html：${mb(raw)} MB → ${mb(file)} MB（slow-mo-algo ${version}）`);
  }

  // ---------- 预览视频和封面图 ----------
  if (withVideo) {
    const chrome =
      process.env.CHROME ??
      ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) =>
        existsSync(p)
      );
    if (!chrome) fail("找不到 Chrome，用环境变量 CHROME 指定");
    if (spawnSync("ffmpeg", ["-version"]).status !== 0) fail("没有 ffmpeg");
    for (const demo of DEMOS) await record(chrome, demo);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

async function record(chrome, demo) {
  const profile = mkdtempSync(path.join(tmp, "chrome-"));
  const browser = spawn(
    chrome,
    ["--headless", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"],
    { stdio: ["ignore", "ignore", "pipe"] }
  );
  const port = await new Promise((resolve) => {
    let err = "";
    browser.stderr.on("data", (chunk) => {
      err += chunk;
      const m = err.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//);
      if (m) resolve(Number(m[1]));
    });
  });
  const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener("open", resolve));
  let id = 0;
  const pending = new Map();
  const frames = [];
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const n = ++id;
      pending.set(n, resolve);
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  ws.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method === "Page.screencastFrame") {
      frames.push({ data: msg.params.data, t: msg.params.metadata.timestamp });
      send("Page.screencastFrameAck", { sessionId: msg.params.sessionId });
    }
  });
  const js = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.text);
    return r.result?.result?.value;
  };

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `file://${path.join(OUT, `${demo.id}.html`)}` });
  for (let k = 0; k < 300 && !(await js("!!window.__sma")); k++) await wait(100);
  if (!(await js("!!window.__sma"))) fail(`${demo.id}：网页没有准备好`);
  // 一共几句、要按几下：src/content/skill.ts 的 demos 里写的要和这里一致
  console.log(`${demo.id}：${await js("__sma.sentences")} 句，要按 ${await js("__sma.count")} 下`);

  const [first, last] = demo.clip;
  // 停在第 first 句之前的最后一下
  const start = await js(`(() => { let p = 0; while (p < __sma.count && __sma.stepOf(p + 1) < ${first - 1}) p++; return p; })()`);
  await js(`__sma.go(${start})`);
  await wait(800);

  await send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  await wait(500);
  for (let s = first; s <= last; s++) {
    await js("__sma.auto()"); // 像按 P：自动演完这一句
    await wait(300);
    for (let k = 0; k < 600 && (await js("__sma.playing() || __sma.isAuto()")); k++) await wait(50);
    await wait(s === last ? 1600 : 1100);
  }
  const stopAt = Date.now() / 1000;
  await send("Page.stopScreencast");
  await wait(300);
  if (frames.length < 10) fail(`${demo.id}：录到的画面太少（${frames.length} 帧）`);

  // 封面图：第一句开始后第 poster 下结束时的样子（算式框还在）
  await js(`__sma.go(${start + demo.poster})`);
  await wait(600);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(path.join(tmp, `${demo.id}-poster.png`), Buffer.from(shot.result.data, "base64"));
  ws.close();
  browser.kill();
  await wait(300);

  // 每一帧按录到的时间排：画面不动时 Chrome 不发新帧，上一帧就停得久一些
  const dir = mkdtempSync(path.join(tmp, `${demo.id}-frames-`));
  const lines = ["ffconcat version 1.0"];
  frames.forEach((frame, index) => {
    const name = `f${String(index).padStart(5, "0")}.jpg`;
    writeFileSync(path.join(dir, name), Buffer.from(frame.data, "base64"));
    const end = index + 1 < frames.length ? frames[index + 1].t : stopAt;
    lines.push(`file '${name}'`, `duration ${Math.max(end - frame.t, 0.001).toFixed(4)}`);
  });
  lines.push(`file 'f${String(frames.length - 1).padStart(5, "0")}.jpg'`);
  writeFileSync(path.join(dir, "list.txt"), `${lines.join("\n")}\n`);

  const video = path.join(OUT, `${demo.id}.mp4`);
  const encode = spawnSync(
    "ffmpeg",
    ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(dir, "list.txt"),
      "-vf", "fps=30,scale=1280:720:flags=lanczos,format=yuv420p",
      "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-profile:v", "high", "-movflags", "+faststart", "-an", video],
    { encoding: "utf8" }
  );
  if (encode.status !== 0) fail(`${demo.id}：视频编码失败\n${encode.stderr}`);
  const poster = path.join(OUT, `${demo.id}.jpg`);
  const still = spawnSync(
    "ffmpeg",
    ["-y", "-v", "error", "-i", path.join(tmp, `${demo.id}-poster.png`), "-vf", "scale=1280:720:flags=lanczos", "-q:v", "3", poster],
    { encoding: "utf8" }
  );
  if (still.status !== 0) fail(`${demo.id}：封面图失败\n${still.stderr}`);
  const seconds = (stopAt - frames[0].t).toFixed(1);
  console.log(`${demo.id}.mp4：${seconds} 秒、${frames.length} 帧，${mb(video)} MB；${demo.id}.jpg：${(statSync(poster).size / 1024).toFixed(0)} KB`);
}
