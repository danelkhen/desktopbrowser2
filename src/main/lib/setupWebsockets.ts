import http from "http"
import * as ws from "ws"
import { IWsClientSocket, IWsReq, IWsRes } from "../../shared/IWsReq"
import { logger } from "./logger"

/**
 * Accepts WebSocket connections at `/api` on `server`. Each connection is handed to `onClient`, which registers the
 * functions the page may call (`invoke`) and gets a way to call the page back (`callback`).
 */
export function setupWebsockets(server: http.Server, onClient: (client: IWsClientSocket) => void) {
    const wss = new ws.WebSocketServer({ noServer: true })

    wss.on("connection", (socket, req) => {
        let id = 0
        const handlers: Record<string, (arg: unknown) => unknown> = {}
        const client: IWsClientSocket = {
            invoke: (name, handler) => {
                handlers[name] = handler
            },
            callback: (name, arg) => {
                const msg: IWsReq = { type: "req", name, arg, oneWay: true, id: (++id).toString() }
                socket.send(JSON.stringify(msg))
            },
        }
        onClient(client)
        logger.debug(`WebSocket connected: ${req.url}`)

        socket.on("message", async message => {
            try {
                const msg = JSON.parse(String(message)) as IWsReq
                if (msg.type !== "req") return
                const res: IWsRes = { type: "res", id: msg.id }
                try {
                    const value = await handlers[msg.name]?.(msg.arg)
                    if (msg.oneWay) return
                    res.value = value
                } catch (err) {
                    res.error = err
                }
                socket.send(JSON.stringify(res))
            } catch (err) {
                logger.warn("Couldn't handle a WebSocket message", { err })
            }
        })
        socket.on("close", async () => {
            await client.destroy?.()
            logger.debug("WebSocket closed")
        })
        socket.on("error", err => logger.warn("WebSocket error", { err }))
    })

    server.on("upgrade", (req, socket, head) => {
        if (req.url !== "/api") return
        wss.handleUpgrade(req, socket, head, t => wss.emit("connection", t, req))
    })
}
