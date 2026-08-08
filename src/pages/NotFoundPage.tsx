import { Link, useLocation } from "react-router";
import { motion } from "framer-motion";
import Seo from "../components/letslearning/Seo";

export default function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <section className="flex min-h-[75svh] items-center justify-center px-6 pb-16 pt-28 text-center">
      <Seo
        title="页面不存在"
        description="你访问的 LetsLearning 页面不存在或已经移动。"
        path={pathname}
        noIndex
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="glass-deep max-w-lg rounded-[28px] px-8 py-12"
      >
        <p className="text-[13px] font-semibold tracking-[0.2em] text-[#2997ff]">404</p>
        <h1 className="headline-gradient mt-3 text-4xl font-semibold tracking-tight">页面没有找到</h1>
        <p className="mt-4 text-[14px] leading-relaxed t-60">
          地址可能输入有误，或者页面已经被移动。你可以返回首页继续观看，或前往文章目录。
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="btn-primary flex h-11 items-center rounded-full px-6 text-[14px] font-semibold text-white"
          >
            返回首页
          </Link>
          <Link
            to="/articles"
            className="glass-chip flex h-11 items-center rounded-full px-6 text-[14px] font-medium t-85"
          >
            浏览文章
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
