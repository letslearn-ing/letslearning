import { motion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

/** 微信公众号关注区块：叙事收束后的行动召唤 */
export default function FollowSection() {
  return (
    <section id="follow" className="relative mx-auto max-w-6xl scroll-mt-28 px-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1.1, ease: EASE }}
        className="glass-deep glass-sheen overflow-hidden rounded-[28px] px-8 py-10 sm:px-12"
      >
        <div className="flex flex-col items-center gap-10 sm:flex-row sm:justify-between sm:gap-14">
          {/* 左侧文案 */}
          <div className="max-w-md text-center sm:text-left">
            <div className="flex items-center justify-center gap-2.5 sm:justify-start">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#07C160]/15">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-[#3fb95f]" aria-hidden>
                  <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.92a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088l-.406-.034zm-3.535 3.687c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z" />
                </svg>
              </span>
              <p className="text-[13px] font-semibold tracking-[0.25em] text-[#3fb95f]">微信公众号</p>
            </div>
            <h2 className="headline-gradient mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              新内容，不错过。
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed t-50">
              扫码关注公众号，新视频与新文章更新时第一时间收到推送。也可以在微信里直接搜索「LetsLearning」。
            </p>
          </div>

          {/* 右侧二维码白卡：扫码需要白底，三主题下统一白色 */}
          <motion.div
            whileHover={{ y: -6, scale: 1.03, transition: { duration: 0.5, ease: EASE } }}
            className="qr-card shrink-0 rounded-[22px] p-3.5"
          >
            <img
              src="wechat-qr.png"
              alt="LetsLearning 微信公众号二维码"
              className="h-36 w-36 rounded-xl sm:h-40 sm:w-40"
              loading="lazy"
            />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
