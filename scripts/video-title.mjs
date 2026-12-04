/**
 * 新视频自动上架（作者 2026-12-04 定的）：从 B 站的标题里认出是哪个系列的第几期，拆出网站上显示的标题和副标题。
 * sync-videos.mjs 遇到新视频时用；认不出的（不是哪个系列的一期）返回 null，照旧标 hidden、不上网站。
 *
 * B 站标题的样子（第 20 期以后大多是这样）：
 *   【从0开始的C++算法课】两个字符串的最长公共子序列怎么求？ |最长公共子序列|动态规划|第20期
 *   → 第 20 期，标题“最长公共子序列”（第二段），副标题“两个字符串的最长公共子序列怎么求？”（第一段）
 *   【从0开始的C++算法课】记忆化搜索：深搜 + 把算过的答案记下来｜滑雪问题｜动态规划｜第21期
 *   → 第一段有“短词：”的，冒号前是标题、后面是副标题
 *   AI 是怎么从数据里找到规律的？用一条直线讲懂梯度下降 【从0开始的AI原理课 | 01】
 *   → 只有一段、中间有问号的，问号（含）前是副标题、后面是标题
 * 拆出来的不一定和作者手工定的一样（第 20 期以后的 9 期对上 7 期），所以新加的条目带 autoTitle: true，改过以后删掉它。
 */

const CPP = /[【〖]*\s*从\s*0\s*开始的\s*C\s*\+\s*\+\s*算法课\s*[】〗]*/i;
const AI = /[【〖]*\s*从\s*0\s*开始的\s*AI\s*原理课\s*(?:[|｜]\s*0*(\d+)\s*)?[】〗]*/i;

/** 标题里英文、数字和汉字之间加空格（网站上的写法，如“Floyd 算法”“C++ 算法课”）；副标题照 B 站原样，不动 */
function spaced(text) {
  return text
    .replace(/([A-Za-z0-9+#])([一-鿿])/g, "$1 $2")
    .replace(/([一-鿿])([A-Za-z0-9])/g, "$1 $2");
}

/** 去掉系列的标记以后，拆出标题和副标题 */
function splitTitle(rest) {
  const parts = rest
    .split(/[|｜]/)
    .map((part) => part.trim())
    .filter((part) => part && !/^第\s*\d+\s*期$/.test(part));
  if (!parts.length) return null;
  const [first] = parts;
  const colon = first.match(/^([^：:]{1,10})[：:]\s*(.+)$/);
  if (colon) return { title: colon[1].trim(), subtitle: colon[2].trim() };
  if (parts.length >= 2) return { title: parts[1], subtitle: first };
  const question = first.match(/^(.+?[？?])\s*(.+)$/);
  if (question) return { title: question[2].trim(), subtitle: question[1].trim() };
  return { title: first, subtitle: "" };
}

/**
 * @param {string} fullTitle B 站上的完整标题
 * @returns {{ series: string, episode: string, title: string, subtitle: string } | null}
 */
export function classifyNewVideo(fullTitle) {
  const text = String(fullTitle ?? "").trim();
  let series = null;
  let number = null;
  let rest = text;

  if (CPP.test(text)) {
    series = "cpp";
    number = text.match(/第\s*0*(\d+)\s*期/)?.[1] ?? null;
    rest = text.replace(CPP, " ");
  } else if (AI.test(text)) {
    series = "ai";
    number = text.match(AI)?.[1] ?? text.match(/第\s*0*(\d+)\s*期/)?.[1] ?? null;
    rest = text.replace(AI, " ");
  }
  // 不是哪个系列的一期（宣传片、别的视频、以后的新系列）：不自动上架
  if (!series || !number) return null;

  // 去掉剩下的空括号（B 站标题里有过“【】从0开始的C++算法课】”这样的笔误）
  rest = rest.replace(/[【〖]\s*[】〗]/g, " ").replace(/^[\s【】〖〗|｜]+|[\s【】〖〗|｜]+$/g, "");
  const split = splitTitle(rest);
  if (!split) return null;

  const padded = number.padStart(2, "0");
  return {
    series,
    episode: series === "cpp" ? `第 ${padded} 期` : `AI 原理课 · ${padded}`,
    title: spaced(split.title),
    subtitle: split.subtitle,
  };
}
