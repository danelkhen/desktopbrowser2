/**
 * The contract for the WebSocket at `/api`: call name → its `request` (if any) and `response`. The page makes these
 * calls on the server (`WsApiClient`), which answers each, and sends the page the events in `WsEvents`.
 */
export interface WsApi {
    /** Starts or stops sending the page `vlcStatusChanged` events whenever VLC's status changes. */
    monitorVlcStatus: { request: boolean; response: void }
}
