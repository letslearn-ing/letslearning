import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// kimi-plugin-inspect-react 是本地开发辅助（注入 code-path 源码定位），
// CI/生产环境可能装不上，故做成可选：装了才启用，不装也能正常构建。
let inspectAttr: (() => any) | null = null;
try {
  // @ts-ignore 可选依赖，类型可能不存在
  const mod = await import("kimi-plugin-inspect-react");
  inspectAttr = mod.inspectAttr;
} catch {
  inspectAttr = null;
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [...(inspectAttr ? [inspectAttr()] : []), react()],
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
