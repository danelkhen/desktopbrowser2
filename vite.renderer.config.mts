import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { readFileSync } from "node:fs"
import { defineConfig } from "vite"

const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string }

// https://vitejs.dev/config
export default defineConfig({
    // Pages are served from the root at any depth (a folder's path is the page's path), so assets load from /.
    base: "/",
    define: {
        APP_VERSION: JSON.stringify(version),
    },
    plugins: [react(), tailwindcss()],
    server: {
        proxy: {
            "/api": {
                target: "http://localhost:7779",
                ws: true,
            },
        },
    },
})
