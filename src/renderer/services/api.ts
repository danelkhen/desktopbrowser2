import { ApiClient, ApiErrorResponse, HttpMethod, IWsApi, IWsApiCallbacks } from "../../shared/api/types"
import { createWsClient } from "../lib/createWsClient"

/** The WebSocket connection to the server, for VLC status updates. */
export const wsClient = createWsClient<IWsApiCallbacks>()

export const wsApi: IWsApi = {
    monitorVlcStatus: t => wsClient.invoke("monitorVlcStatus", t),
}

/** The server's HTTP API, implementing the contract in `Api`. A failed call throws with the server's message. */
export const api: ApiClient = {
    listFiles: req => request("POST", "/files/list", req),
    execute: req => request("POST", "/files/execute", req),
    explore: req => request("POST", "/files/explore", req),
    del: req => request("POST", "/files/delete", req),
    trash: req => request("POST", "/files/trash", req),
    saveFolderSelection: req => request("PUT", "/selections", req),
    deleteFolderSelection: req => request("DELETE", "/selections", req),
    vlcStatus: () => request("GET", "/vlc/status"),
    openVlc: () => request("POST", "/vlc/open"),
    appGetVersion: () => request("GET", "/app/version"),
    checkForUpdates: () => request("POST", "/app/check-for-updates"),
    appInspect: () => request("POST", "/app/inspect"),
    appOpen: () => request("POST", "/app/open"),
    appHide: () => request("POST", "/app/hide"),
    appExit: () => request("POST", "/app/exit"),
}

async function request<T>(method: HttpMethod, path: string, req?: unknown) {
    const res = await fetch(`/api${path}`, {
        method,
        headers: req ? { "Content-Type": "application/json" } : undefined,
        body: req ? JSON.stringify(req) : undefined,
    })
    if (!res.ok) {
        const body = (await res.json().catch(() => null)) as ApiErrorResponse | null
        throw new Error(body?.error || `${res.status} ${res.statusText}`)
    }
    // A route answering void sends 204, with no body.
    const x = (res.status === 204 ? undefined : await res.json()) as T
    return x
}
