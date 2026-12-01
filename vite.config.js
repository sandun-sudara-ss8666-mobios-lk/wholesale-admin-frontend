import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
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
  server:{
    port: 5175,
  },
  build: {
    emptyOutDir: false,
  },
});
