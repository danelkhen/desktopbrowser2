import express from "express"
import proxy from "express-http-proxy"
import http from "http"
import { join } from "path"
import { api } from "../api/api"
import { createWsApi } from "../api/createWsApi"
import { config } from "../config"
import { handleServiceRequest } from "../lib/handleServiceRequest"
import { logger } from "../lib/logger"
import { setupWebsockets } from "../lib/setupWebsockets"

const port = 7779

/**
 * The app's web server on localhost: the API (`/api/<function>`, and a WebSocket at `/api` for VLC status) and the
 * UI, proxied to Vite's dev server in dev mode, else served from the build.
 */
export async function setupWebServer() {
    process.on("uncaughtException", err => logger.error(`Uncaught exception: ${err.message}`, { err }))

    const exp = express()
    exp.use(express.json())
    exp.use("/api/:action", handleServiceRequest(api))

    const rendererDir = join(__dirname, "../renderer")
    if (config.dev && config.ELECTRON_RENDERER_URL) {
        exp.use(proxy(config.ELECTRON_RENDERER_URL))
    } else {
        exp.use("/", express.static(rendererDir))
        exp.get("/*splat", (_req, res) => res.sendFile(join(rendererDir, "index.html")))
    }

    const server = http.createServer(exp)
    setupWebsockets(server, socket => {
        const client = createWsApi({
            vlcStatusChanged: t => socket.callback("vlcStatusChanged", t),
        })
        socket.invoke("monitorVlcStatus", t => client.monitorVlcStatus(!!t))
        socket.destroy = () => client.destroy()
    })

    await new Promise<void>(resolve => server.listen(port, resolve))
    logger.info(`Server started: http://localhost:${port}`)
}
