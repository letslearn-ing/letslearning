/** 微信公众号：二维码要白底，整站本来就是白底。 */
export default function FollowSection() {
  return (
    <section id="follow" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
      <div className="flex items-center gap-5 border-t border-neutral-200 pt-10">
        <img
          src="wechat-qr.png"
          alt="LetsLearning 微信公众号二维码"
          className="h-32 w-32 shrink-0 border border-neutral-200"
          loading="lazy"
        />
        <div>
          <h2 className="text-base font-semibold text-neutral-900">微信公众号</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-500">
            扫码关注公众号，新视频与新文章更新时第一时间收到推送。也可以在微信里直接搜索「LetsLearning」。
          </p>
        </div>
      </div>
    </section>
  );
}
