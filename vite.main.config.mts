import { defineConfig } from "vite"

// https://vitejs.dev/config
export default defineConfig({
    build: {
        rollupOptions: {
            // level is native, so it's loaded from node_modules (see externals in forge.config.mts); ws only tries
            // its optional native helpers and does without them.
            external: ["level", "bufferutil", "utf-8-validate"],
        },
    },
})
