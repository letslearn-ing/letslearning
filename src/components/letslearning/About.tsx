import { motion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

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
    <section id="about" className="relative mx-auto max-w-6xl scroll-mt-28 px-6 py-24">
      <div className="grid items-start gap-14 lg:grid-cols-[1.1fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          <p className="text-[13px] font-semibold tracking-[0.25em] text-[#2997ff]">关于</p>
          <h2 className="headline-gradient mt-3 text-balance text-4xl font-semibold leading-[1.15] tracking-tight sm:text-5xl">
            LetsLearning，
            <br />
            一起学，慢慢学。
          </h2>
          <p className="mt-6 max-w-xl text-[15px] leading-[1.9] t-55">
            LetsLearning 是 B 站知识区的个人势账号，内容围绕编程知识、原理向科普与实用工具分享——代表作
            《从0开始的 C++ 算法课》用二十期篇幅，从环境搭建一路讲到动态规划。
          </p>
          <p className="mt-4 max-w-xl text-[15px] leading-[1.9] t-55">
            没有速成，没有标题党。只有一件事：把每个知识点，讲到真正清楚为止。
          </p>
        </motion.div>

        <div className="flex flex-col gap-5 lg:pt-24">
          {principles.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 1, ease: EASE, delay: i * 0.12 }}
              whileHover={{ y: -5, transition: { duration: 0.5, ease: EASE } }}
              className="glass glass-sheen rounded-3xl p-7"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2997ff]/15 text-[13px] font-semibold text-[#6ec1ff]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[18px] font-semibold tracking-tight t-92">{p.title}</h3>
              </div>
              <p className="mt-3 text-[14px] leading-relaxed t-50">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
