import Seo from "../components/letslearning/Seo";

/** Skill：老李 2026-12 在做，做好了再放；现在只是占位，不让搜索引擎收录。 */
export default function SkillPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 pt-14 sm:px-6 sm:pt-20">
      <Seo title="Skill" description="LetsLearning 的 Skill，准备中。" path="/skill/" noIndex />
      <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">Skill</h1>
      <p className="mt-3 text-sm text-neutral-500">还在准备，过几天放上来。</p>
    </section>
  );
}
