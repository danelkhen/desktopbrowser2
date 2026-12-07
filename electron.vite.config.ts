import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "electron-vite"
import { resolve } from "path"

export default defineConfig({
    main: {
        build: { lib: { entry: "src/main/main.ts" } },
    },
    preload: {
        build: { lib: { entry: "src/preload/preload.ts" } },
    },
    renderer: {
        define: {
            APP_VERSION: JSON.stringify(process.env.npm_package_version),
        },
        resolve: {
            alias: {
                "@renderer": resolve("src/renderer/src"),
            },
        },
        plugins: [react(), tailwindcss()],
        server: {
            proxy: {
                "/api": {
                    target: "http://localhost:7779",
                    ws: true,
                },
            },
            fs: {
                strict: false,
            },
        },
    },
})
