import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ isSsrBuild }) => ({
  // 站点使用自定义域名 letslearn.ing，所有构建资源都从域名根路径加载。
  // 固定根路径可以避免把未知路由误判成 GitHub 仓库名前缀。
  base: "/",
  plugins: [react()],
  server: {
    port: 3000,
  },
  build: {
    // 项目本身是公开源码；保留 source map 便于线上错误定位并通过产物完整性检查。
    sourcemap: true,
    // 预渲染用的那份（vite build --ssr，输出到 dist-ssr/，不发布）不用再拷一遍 public/ 里的封面和样例
    copyPublicDir: !isSsrBuild,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
