import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const port = Number(env.PORT || 5175);

  return {
    plugins: [react()],
    optimizeDeps: {
      include: [
        "react-quill",
        "@tiptap/react",
        "@tiptap/starter-kit",
        "@tiptap/extension-text-align",
        "@tiptap/extension-image",
        "@tiptap/extension-link",
        "@tiptap/extension-underline",
      ],
    },
    define: {
      global: "globalThis",
    },
    server: {
      port,
    },
    preview: {
      port,
    },
    build: {
      emptyOutDir: false,
    },
  };
});
