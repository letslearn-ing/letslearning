import Seo from "../components/letslearning/Seo";

/** Skill：作者 2026-12 在做，做好了再放；现在只是占位，不让搜索引擎收录。 */
export default function SkillPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 pt-16 sm:px-6 sm:pt-24">
      <Seo title="Skill" description="LetsLearning 的 Skill，准备中。" path="/skill/" noIndex />
      <p className="text-sm font-medium text-stone-500">Skill</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-900 sm:text-6xl">准备中</h1>
    </section>
  );
}
