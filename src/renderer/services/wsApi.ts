import { WsApiClient } from "../../shared/api/support"
import { createWsClient } from "../lib/createWsClient"

const wsClient = createWsClient()

/** The server's WebSocket API, implementing the contract in `WsApi`, and its events (`on`). */
export const wsApi: WsApiClient = {
    monitorVlcStatus: req => wsClient.call("monitorVlcStatus", req),
    on: wsClient.on,
}
