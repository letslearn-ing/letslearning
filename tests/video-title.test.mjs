import assert from "node:assert/strict";
import test from "node:test";
import { classifyNewVideo } from "../scripts/video-title.mjs";

// 用已经上线的几期的 B 站标题核对：新视频自动上架时会拆成什么样（作者 2026-12-04 定了自动上架）
const cases = [
  [
    "【从0开始的C++算法课】两个字符串的最长公共子序列怎么求？ |最长公共子序列|动态规划|第20期",
    { series: "cpp", episode: "第 20 期", title: "最长公共子序列", subtitle: "两个字符串的最长公共子序列怎么求？" },
  ],
  [
    "【从0开始的C++算法课】记忆化搜索：深搜 + 把算过的答案记下来｜滑雪问题｜动态规划｜第21期",
    { series: "cpp", episode: "第 21 期", title: "记忆化搜索", subtitle: "深搜 + 把算过的答案记下来" },
  ],
  [
    "【从0开始的C++算法课】除了上海自来水来自海上，还有别的吗 | 最长回文子序列｜区间动态规划｜第22期",
    { series: "cpp", episode: "第 22 期", title: "最长回文子序列", subtitle: "除了上海自来水来自海上，还有别的吗" },
  ],
  [
    "【从0开始的C++算法课】怎么快速算出数组里一段数的和？｜前缀和｜第23期",
    { series: "cpp", episode: "第 23 期", title: "前缀和", subtitle: "怎么快速算出数组里一段数的和？" },
  ],
  [
    "〖从0开始的C++算法课〗从1号站到7号站，最少要坐几站？｜图的广度优先搜索｜无权图 | 第26期",
    { series: "cpp", episode: "第 26 期", title: "图的广度优先搜索", subtitle: "从1号站到7号站，最少要坐几站？" },
  ],
  // B 站标题里的笔误“【】从0开始的C++算法课】”也认得出；标题拆成第二段“带权图的最短路”（网站上手工定的是“Dijkstra 算法”）
  [
    "【】从0开始的C++算法课】从 A 到 F 最短要走多少公里 ｜ 带权图的最短路 ｜ Dijkstra算法 ｜ 第27期",
    { series: "cpp", episode: "第 27 期", title: "带权图的最短路", subtitle: "从 A 到 F 最短要走多少公里" },
  ],
  // 英文和汉字之间加空格：“Floyd算法”→“Floyd 算法”
  [
    "【从0开始的C++算法课】任意两站之间最快要几分钟？一次算出所有两点之间的最短路 ｜ Floyd算法 ｜ 弗洛伊德算法 | 第28期",
    {
      series: "cpp",
      episode: "第 28 期",
      title: "Floyd 算法",
      subtitle: "任意两站之间最快要几分钟？一次算出所有两点之间的最短路",
    },
  ],
  [
    "AI 是怎么从数据里找到规律的？用一条直线讲懂梯度下降 【从0开始的AI原理课 | 01】",
    { series: "ai", episode: "AI 原理课 · 01", title: "用一条直线讲懂梯度下降", subtitle: "AI 是怎么从数据里找到规律的？" },
  ],
];

test("新视频：从 B 站标题认出系列、期号，拆出标题和副标题", () => {
  for (const [fullTitle, expected] of cases) assert.deepEqual(classifyNewVideo(fullTitle), expected, fullTitle);
});

test("不是哪个系列的一期：不自动上架", () => {
  // 别的视频、没有期号的（比如宣传片）、以后的新系列
  assert.equal(classifyNewVideo("《Linux非官方指南》第一期-开篇~了解各种主流的操作系统《Linux非官方使用指南》01"), null);
  assert.equal(classifyNewVideo("【AI】0基础用AI做出一个唱歌视频，真的很简单！"), null);
  assert.equal(classifyNewVideo("【从0开始的C++算法课】slow-mo-algo：按一下空格，演一步"), null);
  assert.equal(classifyNewVideo("【从0开始的计算机组成原理】电路怎么算 1 + 1 | 第01期"), null);
  assert.equal(classifyNewVideo(""), null);
});
