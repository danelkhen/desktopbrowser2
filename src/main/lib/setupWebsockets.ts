import http from "http"
import * as ws from "ws"
import { WsRequest, WsServerMessage } from "../../shared/api/support"
import { WsConnection, WsEmit } from "../api/types"
import { logger } from "./logger"

/**
 * Accepts WebSocket connections at `/api` on `server`. Each connection gets its handlers from `connect`, which is
 * given a way to send the page events; each call is answered with its handler's result or error.
 */
export function setupWebsockets(server: http.Server, connect: (emit: WsEmit) => WsConnection) {
    const wss = new ws.WebSocketServer({ noServer: true })

    wss.on("connection", (socket, req) => {
        function send(msg: WsServerMessage) {
            socket.send(JSON.stringify(msg))
        }
        const emit: WsEmit = (name, data) => send({ type: "event", name, data })
        const { handlers, close } = connect(emit)
        // Each call has its own request type; calling one by name only needs what they have in common.
        const calls = handlers as Record<string, (req?: unknown) => Promise<unknown>>
        logger.debug(`WebSocket connected: ${req.url}`)

        async function onMessage(data: ws.RawData) {
            let msg: WsRequest | undefined
            try {
                msg = JSON.parse(String(data)) as WsRequest
                if (!Object.hasOwn(calls, msg.name)) throw new Error(`No such WebSocket call: ${msg.name}`)
                const value = await calls[msg.name]!(msg.req)
                send({ type: "res", id: msg.id, value })
            } catch (err) {
                const error = err instanceof Error ? err.message : String(err)
                logger.warn(`WebSocket call ${msg?.name} failed: ${error}`, { err })
                if (msg) send({ type: "res", id: msg.id, error })
            }
        }
        socket.on("message", data => void onMessage(data))
        socket.on("close", () => {
            close()
            logger.debug("WebSocket closed")
        })
        socket.on("error", err => logger.warn("WebSocket error", { err }))
    })

    server.on("upgrade", (req, socket, head) => {
        if (req.url !== "/api") return
        wss.handleUpgrade(req, socket, head, t => wss.emit("connection", t, req))
    })
}
