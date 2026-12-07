import react from "@vitejs/plugin-react"
import { defineConfig } from "electron-vite"
import { resolve } from "path"
import svgr from "vite-plugin-svgr"

export default defineConfig({
    main: {},
    preload: {},
    renderer: {
        define: {
            APP_VERSION: JSON.stringify(process.env.npm_package_version),
        },
        resolve: {
            alias: {
                "@renderer": resolve("src/renderer/src"),
            },
        },
        plugins: [svgr(), react()],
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
