import ReconnectingWebSocket from "reconnecting-websocket"
import { WsEvents } from "../../shared/api/WsEvents"
import { WsRequest, WsResponse, WsServerMessage } from "../../shared/api/support"

type Listener = (data: unknown) => void

/**
 * The WebSocket connection to the app's server at `/api`, reconnecting when it drops (calls made meanwhile are sent
 * once it's back). `call` makes a WsApi call and resolves to its answer; `on` listens to the server's events.
 */
export function createWsClient() {
    let lastId = 0
    const pending = new Map<number, (res: WsResponse) => void>()
    const listeners = new Map<string, Set<Listener>>()

    const url = new URL(location.href)
    url.search = ""
    url.protocol = "ws:"
    url.pathname = "/api"
    const webSocket = new ReconnectingWebSocket(url.toString())

    webSocket.addEventListener("message", e => {
        const msg = JSON.parse(e.data) as WsServerMessage
        if (msg.type === "event") {
            listeners.get(msg.name)?.forEach(t => t(msg.data))
            return
        }
        pending.get(msg.id)?.(msg)
        pending.delete(msg.id)
    })

    /** Makes the WsApi call `name` with `req`; throws with the server's message when it fails. */
    async function call<T>(name: string, req?: unknown) {
        const msg: WsRequest = { type: "req", id: ++lastId, name, req }
        const answer = new Promise<WsResponse>(resolve => pending.set(msg.id, resolve))
        webSocket.send(JSON.stringify(msg))
        const res = await answer
        if (res.error) throw new Error(res.error)
        const x = res.value as T
        return x
    }

    /** Calls `listener` with each `name` event, until the returned function is called. */
    function on<T extends keyof WsEvents>(name: T, listener: (data: WsEvents[T]) => void) {
        const set = listeners.get(name) ?? new Set()
        // The server sends each event with its WsEvents data.
        set.add(listener as Listener)
        listeners.set(name, set)
        return () => set.delete(listener as Listener)
    }

    return { call, on }
}

export type WsClient = ReturnType<typeof createWsClient>
