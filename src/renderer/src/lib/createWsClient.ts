import ReconnectingWebSocket from "reconnecting-websocket"
import { IWsMessage, IWsReq, IWsRes } from "../../../shared/IWsReq"

type Handler = (arg: unknown) => unknown

/**
 * The WebSocket connection to the app's server at `/api`, reconnecting when it drops. `invoke` calls a server
 * function and waits for its answer; `on` handles the calls the server makes back (`C` names them, e.g.
 * `IWsApiCallbacks`), answering with what the handler returns.
 */
export function createWsClient<C extends object>() {
    let id = 0
    const handlers = new Map<string, Set<Handler>>()

    const url = new URL(location.href)
    url.search = ""
    url.protocol = "ws:"
    url.pathname = "/api"
    const webSocket = new ReconnectingWebSocket(url.toString())

    async function onMessage(e: MessageEvent) {
        const msg = JSON.parse(e.data) as IWsMessage
        if (msg.type !== "req") return
        let value: unknown
        for (const handler of handlers.get(msg.name) ?? []) {
            value = await handler(msg.arg)
        }
        if (msg.oneWay) return
        const res: IWsRes = { type: "res", id: msg.id, value }
        webSocket.send(JSON.stringify(res))
    }
    webSocket.addEventListener("message", e => void onMessage(e))

    async function invoke<T>(name: string, arg?: unknown) {
        const req: IWsReq = { type: "req", name, arg, id: (++id).toString() }
        webSocket.send(JSON.stringify(req))
        const res = await new Promise<IWsRes<T>>(resolve => {
            function onRes(e: MessageEvent) {
                const msg = JSON.parse(e.data) as IWsRes<T>
                if (msg.id !== req.id) return
                webSocket.removeEventListener("message", onRes)
                resolve(msg)
            }
            webSocket.addEventListener("message", onRes)
        })
        if (res.error) throw res.error
        return res.value as T
    }

    function invokeOneWay(name: string, arg?: unknown) {
        const req: IWsReq = { type: "req", name, arg, id: (++id).toString(), oneWay: true }
        webSocket.send(JSON.stringify(req))
    }

    /** Handles the server's `name` calls with `handler`, until the returned function is called. */
    function on<K extends keyof C & string>(name: K, handler: C[K]) {
        const set = handlers.get(name) ?? new Set()
        set.add(handler as Handler)
        handlers.set(name, set)
        return () => set.delete(handler as Handler)
    }

    return { invoke, invokeOneWay, on }
}

export type WsClient = ReturnType<typeof createWsClient>
