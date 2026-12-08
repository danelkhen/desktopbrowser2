import { IVlcStatus } from "./types"

/** The events the server sends the page over the WebSocket: event name → its data. */
export interface WsEvents {
    /** VLC's status changed, while the page monitors it. */
    vlcStatusChanged: IVlcStatus
}
