import { Api, IWsApi, IWsApiCallbacks } from "../../../shared/Api"
import { createWsClient } from "../lib/createWsClient"
import { httpInvoke } from "../lib/httpInvoke"

/** The WebSocket connection to the server, for VLC status updates. */
export const wsClient = createWsClient<IWsApiCallbacks>()

export const wsApi: IWsApi = {
    monitorVlcStatus: t => wsClient.invoke("monitorVlcStatus", t),
}

/** The server's HTTP API. */
export const api: Api = {
    openVlc: () => httpInvoke("/api/openVlc"),
    vlcStatus: () => httpInvoke("/api/vlcStatus"),
    listFiles: req => httpInvoke("/api/listFiles", req),
    saveFolderSelection: req => httpInvoke("/api/saveFolderSelection", req),
    deleteFolderSelection: req => httpInvoke("/api/deleteFolderSelection", req),
    execute: req => httpInvoke("/api/execute", req),
    explore: req => httpInvoke("/api/explore", req),
    del: req => httpInvoke("/api/del", req),
    trash: req => httpInvoke("/api/trash", req),
    appInspect: () => httpInvoke("/api/appInspect"),
    appOpen: () => httpInvoke("/api/appOpen"),
    appExit: () => httpInvoke("/api/appExit"),
    checkForUpdates: () => httpInvoke("/api/checkForUpdates"),
    appGetVersion: () => httpInvoke("/api/appGetVersion"),
    appHide: () => httpInvoke("/api/appHide"),
}
