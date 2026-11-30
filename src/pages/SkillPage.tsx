import Seo from "../components/letslearning/Seo";

/** Skill：老李 2026-12 在做，做好了再放；现在只是占位，不让搜索引擎收录。 */
export default function SkillPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 pt-16 sm:px-6 sm:pt-24">
      <Seo title="Skill" description="LetsLearning 的 Skill，准备中。" path="/skill/" noIndex />
      <p className="text-sm font-medium text-stone-500">Skill</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-900 sm:text-6xl">准备中。</h1>
      <p className="mt-5 text-base leading-relaxed text-stone-500 sm:text-lg">过几天放上来。</p>
      <div className="mt-14 flex h-56 items-center justify-center rounded-3xl border border-dashed border-stone-300 text-sm text-stone-400">
        这里会放上 Skill
      </div>
    </section>
  );
}
