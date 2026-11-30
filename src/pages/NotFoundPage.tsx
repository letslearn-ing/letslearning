import { Link, useLocation } from "react-router";
import Seo from "../components/letslearning/Seo";

export default function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <Seo
        title="页面不存在"
        description="你访问的 LetsLearning 页面不存在或已经移动。"
        path={pathname}
        noIndex
      />
      <p className="text-sm text-neutral-400">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-neutral-900">页面没有找到</h1>
      <p className="mt-3 text-sm leading-relaxed text-neutral-500">地址可能输入有误，或者页面已经被移动。</p>
      <p className="mt-6 flex gap-6 text-sm">
        <Link to="/" className="underline underline-offset-4 hover:text-neutral-600">
          返回首页
        </Link>
        <Link to="/articles" className="underline underline-offset-4 hover:text-neutral-600">
          全部文章
        </Link>
      </p>
    </section>
  );
}
