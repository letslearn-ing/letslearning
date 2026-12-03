import { useEffect, useState } from "react";
import Seo from "../components/letslearning/Seo";
import SkillDemo from "../components/letslearning/SkillDemo";
import { slowMoAlgo } from "../content/skill";

// 页面标题和简介：scripts/postbuild.mjs 生成静态入口时用同样的两句，改的话两边一起改
const TITLE = "slow-mo-algo：按一下，演一步";
const DESCRIPTION =
  "slow-mo-algo 是一个免费的 Agent Skill：把一道算法题交给 AI 编程助手，做出按空格一步一步演示的讲解网页，代码跑过验证。MIT 许可。";

const steps = [
  { title: "确认题目", desc: "把题目整理成固定格式；题目没写清的数据范围，列成问题问你。", you: true },
  { title: "解题", desc: "写出解法、暴力解法和随机数据，对拍到全部一致；画面上要画的每个数，都由程序算出来。" },
  { title: "估算用量", desc: "告诉你大约要用多少 token、多少分钟，你同意了才往下做。", you: true },
  { title: "逐句稿", desc: "每一句字幕都写明数字和结论从哪来；说增长快慢、说为什么一定对，都要有程序在小数据上查过。" },
  { title: "审稿", desc: "另起一个 agent，只看题目和逐句稿，逐句查对不对、新手跟不跟得上。" },
  { title: "分镜", desc: "每一句画面上出现什么、观众先看哪里、哪个东西变色。" },
  { title: "生成网页", desc: "检查全部通过才生成。一个文件，不联网也能打开。" },
];

const principles = [
  { title: "不凭记忆", desc: "画面上的每个数、终端里的每一行输出，都是程序算出来、跑出来的。" },
  { title: "对拍", desc: "解法和最慢但一定对的暴力解法，在几百组随机数据上逐一比对，全部一致才算对。" },
  { title: "有理有据", desc: "每个“所以”都写明理由从哪来；说增长快慢、说为什么一定对，都由程序在小数据上检查。" },
  { title: "两道关", desc: "另一个 agent 逐句审稿；检查脚本有一项不过，网页就不生成。" },
];

// 快递站最短距离那个样例，v0.6.0 跑检查时打印的数（check.py：66 句、对拍 300 组全部一致、trace 核对 8 处）
const proofs = [
  { value: "66", unit: "句", label: "逐句审过，检查全部通过" },
  { value: "300", unit: "组", label: "随机数据对拍，全部一致" },
  { value: "8", unit: "处", label: "画面上的数和程序算的核对" },
];

const sections = ["题意", "直接做法", "推导", "常见错误", "规律", "写代码", "测试"];

const installPaths = [
  { agent: "Claude Code", user: "~/.claude/skills/", project: ".claude/skills/" },
  { agent: "OpenAI Codex", user: "~/.agents/skills/", project: ".agents/skills/" },
  { agent: "GitHub Copilot（VS Code）", user: "~/.copilot/skills/", project: ".github/skills/" },
];

const keys = [
  { keys: ["空格", "→", "点击"], desc: "下一个动作" },
  { keys: ["←"], desc: "退回一个动作" },
  { keys: ["P"], desc: "自动演完这一句" },
];

const link =
  "font-medium text-stone-900 underline decoration-stone-300 underline-offset-[6px] transition-colors hover:decoration-stone-900";

interface ReleaseAsset {
  name: string;
  download_count: number;
}

/**
 * 下载次数：从 GitHub 读每个版本 Releases 里 zip 的下载次数，加起来（不含 git clone 和 GitHub 自动生成的源码包）。
 * 读不到（网络不好、超过每小时 60 次）就不显示。
 */
function useDownloadCount(api: string) {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch(api, { headers: { Accept: "application/vnd.github+json" }, signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
      .then((releases: { assets: ReleaseAsset[] }[]) => {
        const total = releases
          .flatMap((release) => release.assets)
          .filter((asset) => /^slow-mo-algo-v[\d.]+\.zip$/.test(asset.name))
          .reduce((sum, asset) => sum + asset.download_count, 0);
        setCount(total);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [api]);
  return count;
}

/** Skill：slow-mo-algo 的介绍页。版本号、下载地址、样例在 src/content/skill.ts。 */
export default function SkillPage() {
  const { name, version, released, repo, download, changelog, demos, releasesApi } = slowMoAlgo;
  const downloads = useDownloadCount(releasesApi);

  return (
    <>
      <Seo
        title={TITLE}
        description={DESCRIPTION}
        path="/skill/"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name,
          applicationCategory: "DeveloperApplication",
          operatingSystem: "macOS, Windows, Linux",
          softwareVersion: version,
          license: "https://opensource.org/licenses/MIT",
          downloadUrl: download,
          url: "https://letslearn.ing/skill/",
          description: DESCRIPTION,
          offers: { "@type": "Offer", price: "0", priceCurrency: "CNY" },
          author: { "@type": "Organization", name: "LetsLearning", url: "https://letslearn.ing/" },
        }}
      />

      <section className="ll-container pt-16 sm:pt-24">
        <p className="text-sm font-medium text-stone-500">
          Skill · {name} · v{version}
        </p>
        <h1 className="mt-4 text-6xl font-semibold leading-[1.08] tracking-tight text-stone-900 sm:text-8xl wide:2xl:text-9xl">
          按一下，
          <br />
          演一步。
        </h1>
        <p className="mt-7 max-w-2xl text-pretty text-lg leading-relaxed text-stone-500 wide:2xl:max-w-3xl wide:2xl:text-xl">
          {name} 是一个 Agent Skill。把一道算法题交给 Claude Code、Codex 这类 AI
          编程助手，它会照着做讲解视频的流程，做出一个讲解网页：字幕一句一句出来，每按一次空格，画面就演一个动作，最后给出跑过验证的代码。
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
          <a
            href={download}
            className="inline-flex items-center gap-2 rounded-full bg-stone-900 py-3 pl-5 pr-6 text-sm font-medium text-white transition-colors hover:bg-stone-700"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            下载 v{version}
          </a>
          <a href={repo} target="_blank" rel="noreferrer" className="group block">
            <span className="text-sm font-medium text-stone-900 underline decoration-stone-300 underline-offset-[6px] transition-colors group-hover:decoration-stone-900">
              GitHub 上看源码 →
            </span>
            <span className="mt-2 block text-xs text-stone-500">觉得有用，点个 Star ★ 支持一下</span>
          </a>
        </div>
        <p className="mt-6 text-xs text-stone-400">
          免费 · MIT 许可 · {released} 发布{downloads !== null && ` · 已下载 ${downloads.toLocaleString("zh-CN")} 次`} · 支持 Claude Code、Codex、GitHub Copilot 等
        </p>
      </section>

      <section aria-label="样例" className="ll-container-demo mt-14 sm:mt-20">
        <SkillDemo demos={demos} />
      </section>

      {/* 流程：像做一期视频那样，逐步拆解；用户只确认两次 */}
      <section
        aria-labelledby="skill-flow"
        className="ll-container mt-24 grid gap-10 sm:mt-32 lg:grid-cols-[15rem_1fr] lg:gap-16"
      >
        <div>
          <p className="text-sm font-medium text-stone-500">怎么做出来的</p>
          <h2 id="skill-flow" className="mt-3 text-2xl font-semibold leading-snug tracking-tight text-stone-900">
            像做一期视频那样，
            <br />
            逐步拆解。
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-stone-500">每一遍做完都要过检查，没过就不往下走。整个过程你只用确认两次。</p>
        </div>
        <ol className="grid gap-x-10 gap-y-9 sm:grid-cols-2 wide:2xl:grid-cols-3 wide:min-[1800px]:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-5">
              <span className="w-10 shrink-0 text-3xl font-light tabular-nums leading-none text-stone-300">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="flex items-center gap-2 text-base font-medium text-stone-900">
                  {step.title}
                  {step.you && (
                    <span className="rounded-full bg-stone-900 px-2 py-0.5 text-[11px] font-medium text-white">你确认</span>
                  )}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-500">{step.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 讲法：七段 + 每个数都有出处 */}
      <section aria-label="讲法" className="ll-container mt-24 grid gap-4 sm:mt-32 md:grid-cols-5">
        <div className="rounded-3xl bg-stone-100 p-7 sm:p-8 md:col-span-2">
          <p className="text-sm font-medium text-stone-500">讲解分七段</p>
          <ol className="mt-6 space-y-2">
            {sections.map((section, index) => (
              <li key={section} className="flex items-baseline gap-4">
                <span className="w-5 text-sm tabular-nums text-stone-400">{index + 1}</span>
                <span className="text-lg text-stone-900">{section}</span>
              </li>
            ))}
          </ol>
          <dl className="mt-8 space-y-3 text-sm">
            <div>
              <dt className="text-stone-500">字幕</dt>
              <dd className="mt-0.5 text-stone-900">中文或英文</dd>
            </div>
            <div>
              <dt className="text-stone-500">代码</dt>
              <dd className="mt-0.5 leading-relaxed text-stone-900">C++（默认）、Python、Go、Java、JavaScript、TypeScript、PHP</dd>
            </div>
          </dl>
        </div>
        <div className="flex flex-col rounded-3xl bg-stone-900 p-7 text-white sm:p-8 md:col-span-3">
          <p className="text-sm font-medium text-stone-400">每个数都有出处</p>
          <ul className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {principles.map((principle) => (
              <li key={principle.title}>
                <h3 className="text-base font-medium">{principle.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-400">{principle.desc}</p>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-10">
            <p className="text-xs text-stone-500">“快递站到各村的最短距离”这个样例做出来时：</p>
            <dl className="mt-4 grid grid-cols-3 gap-4">
              {proofs.map((proof) => (
                // 数字在上、说明在下：dt 写在前面（HTML 要求），用 flex-col-reverse 倒过来显示
                <div key={proof.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-xs leading-relaxed text-stone-400">{proof.label}</dt>
                  <dd>
                    <span className="text-4xl font-light tabular-nums tracking-tight">{proof.value}</span>
                    <span className="ml-1 text-sm text-stone-400">{proof.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 安装 */}
      <section
        aria-labelledby="skill-install"
        className="ll-container mt-24 grid gap-10 sm:mt-32 lg:grid-cols-[15rem_1fr] lg:gap-16"
      >
        <div>
          <p className="text-sm font-medium text-stone-500">安装</p>
          <h2 id="skill-install" className="mt-3 text-2xl font-semibold leading-snug tracking-tight text-stone-900">
            交给你的 AI 助手。
          </h2>
        </div>
        <div className="min-w-0">
          <ol className="space-y-9">
            <li className="flex gap-5">
              <span className="w-6 shrink-0 text-2xl font-light tabular-nums leading-none text-stone-300">1</span>
              <div className="min-w-0 flex-1">
                <p className="text-base font-medium text-stone-900">下载</p>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-500">
                  <a href={download} className={link}>
                    {name}-v{version}.zip
                  </a>
                  ，约 12 MB。
                </p>
              </div>
            </li>
            <li className="flex gap-5">
              <span className="w-6 shrink-0 text-2xl font-light tabular-nums leading-none text-stone-300">2</span>
              <div className="min-w-0 flex-1">
                <p className="text-base font-medium text-stone-900">把 zip 交给助手，对它说：</p>
                <CopyLine text={`照着 ${name} 里的 INSTALL.md，把这个 skill 装好。`} />
                <p className="mt-3 text-sm leading-relaxed text-stone-500">
                  它会把 skill 放到对的位置，检查 Python 和编译器，缺什么先问你再装，最后跑一遍样例。
                </p>
              </div>
            </li>
          </ol>

          <p className="mt-12 text-sm leading-relaxed text-stone-500">
            也可以自己解压，把 <code className="text-stone-900">{name}</code> 文件夹（里面直接就是 SKILL.md）放到：
          </p>
          {/* 手机上放不下三列：一个助手一块，竖着列 */}
          <ul className="mt-4 space-y-2 sm:hidden">
            {installPaths.map((row) => (
              <li key={row.agent} className="rounded-2xl bg-stone-100 px-5 py-4 text-sm">
                <p className="font-medium text-stone-900">{row.agent}</p>
                <p className="mt-2 flex flex-wrap justify-between gap-x-3 text-stone-500">
                  所有项目都能用<code className="font-mono text-[13px] text-stone-900">{row.user}</code>
                </p>
                <p className="mt-1 flex flex-wrap justify-between gap-x-3 text-stone-500">
                  只在一个项目里用<code className="font-mono text-[13px] text-stone-900">{row.project}</code>
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-4 hidden overflow-x-auto rounded-2xl bg-stone-100 sm:block">
            <table className="w-full min-w-[30rem] text-left text-sm">
              <thead className="text-xs text-stone-500">
                <tr>
                  <th scope="col" className="px-5 pb-2 pt-4 font-medium">
                    助手
                  </th>
                  <th scope="col" className="px-5 pb-2 pt-4 font-medium">
                    所有项目都能用
                  </th>
                  <th scope="col" className="px-5 pb-2 pt-4 font-medium">
                    只在一个项目里用
                  </th>
                </tr>
              </thead>
              <tbody className="text-stone-900 [&_tr:last-child>*]:pb-4">
                {installPaths.map((row) => (
                  <tr key={row.agent}>
                    <th scope="row" className="px-5 py-2.5 font-normal">
                      {row.agent}
                    </th>
                    <td className="px-5 py-2.5 font-mono text-[13px]">{row.user}</td>
                    <td className="px-5 py-2.5 font-mono text-[13px]">{row.project}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-stone-500">
            需要 Python 3.8 或更高版本，以及所用编程语言的编译器或运行环境（C++ 要 g++ 或 clang++）。
          </p>
        </div>
      </section>

      {/* 使用 */}
      <section
        aria-labelledby="skill-use"
        className="ll-container mt-24 grid gap-10 sm:mt-32 lg:grid-cols-[15rem_1fr] lg:gap-16"
      >
        <div>
          <p className="text-sm font-medium text-stone-500">使用</p>
          <h2 id="skill-use" className="mt-3 text-2xl font-semibold leading-snug tracking-tight text-stone-900">
            把题目发给它。
          </h2>
        </div>
        <div className="min-w-0">
          <CopyLine text={`用 ${name} 讲一下这道题：`} />
          <p className="mt-4 text-sm leading-relaxed text-stone-500">
            后面贴上题目，文字、截图或链接都行。它会先跟你确认题目，再告诉你大约要用多少 token、多少分钟；你同意以后，它自己做完，交给你一个网页文件，用浏览器打开就能看。
          </p>
          <dl className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-3">
            {keys.map((item) => (
              <div key={item.desc}>
                <dt className="flex flex-wrap gap-1.5">
                  {item.keys.map((key) => (
                    <kbd
                      key={key}
                      className="inline-block min-w-[2rem] rounded-lg bg-white px-2 py-1 text-center font-sans text-sm font-medium text-stone-800 ring-1 ring-inset ring-stone-300"
                    >
                      {key}
                    </kbd>
                  ))}
                </dt>
                <dd className="mt-2 text-sm text-stone-500">{item.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="ll-container mt-24 sm:mt-32">
        <p className="flex flex-wrap gap-x-5 gap-y-2 text-xs leading-relaxed text-stone-400">
          <span>
            {name} v{version} · {released} 发布
          </span>
          <a href={changelog} target="_blank" rel="noreferrer" className="hover:text-stone-900">
            更新记录 ↗
          </a>
          <span>MIT 许可；附带的字体各自用 SIL OFL 1.1</span>
          <span>由 LetsLearning 根据《从0开始的C++算法课》的制作经验整理</span>
        </p>
      </section>
    </>
  );
}

/** 一行可以复制的话（发给 AI 助手的） */
function CopyLine({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // 浏览器不让写剪贴板时（比如不是 https），就让用户自己选中复制
    }
  };

  return (
    <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-stone-100 py-2.5 pl-5 pr-2.5">
      <p className="min-w-0 text-sm text-stone-900">{text}</p>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:bg-white hover:text-stone-900"
      >
        <span aria-live="polite">{copied ? "已复制" : "复制"}</span>
      </button>
    </div>
  );
}
