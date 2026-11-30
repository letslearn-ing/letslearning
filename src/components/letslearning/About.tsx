const principles = [
  {
    title: "从 0 开始",
    desc: "每个系列都从环境搭建与第 0 期讲起，不预设任何基础，谁都能跟上。",
  },
  {
    title: "原理向",
    desc: "不只给代码和结论，更在意「为什么」——把推导过程一步步走完。",
  },
  {
    title: "讲清楚",
    desc: "一期只讲透一件事。递归、贪心、动态规划，都有自己的节奏。",
  },
];

export default function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-20 sm:px-6">
      <h2 className="text-xl font-semibold text-neutral-900">关于</h2>
      <div className="mt-4 max-w-2xl space-y-3 text-[15px] leading-relaxed text-neutral-600">
        <p>
          LetsLearning 是 B 站知识区的个人势账号，内容围绕编程知识、原理向科普与实用工具分享——代表作《从0开始的 C++
          算法课》用二十期篇幅，从环境搭建一路讲到动态规划。
        </p>
        <p>没有速成，没有标题党。只有一件事：把每个知识点，讲到真正清楚为止。</p>
      </div>
      <dl className="mt-8 grid max-w-4xl gap-6 sm:grid-cols-3">
        {principles.map((principle) => (
          <div key={principle.title}>
            <dt className="text-sm font-medium text-neutral-900">{principle.title}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-neutral-500">{principle.desc}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
