import plugin from "tailwindcss/plugin";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // 只用系统字体：苹果设备是苹方，Windows 是微软雅黑，不额外下载字体
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          '"Noto Sans CJK SC"',
          "system-ui",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", '"Liberation Mono"', "monospace"],
      },
    },
  },
  plugins: [
    // wide:：只在宽版（右上角“加宽”打开，<html data-layout="wide">）时生效，比如 wide:xl:grid-cols-3
    plugin(({ addVariant }) => {
      addVariant("wide", 'html[data-layout="wide"] &');
    }),
  ],
};
