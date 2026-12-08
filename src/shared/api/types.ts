import { Api } from "./Api"

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE"

/**
 * One HTTP route of an API contract: its method, its path (relative to `/api`), `request` when it takes a JSON body
 * (never on GET), and its `response` (`void` answers 204).
 */
export interface RouteDef {
    method: HttpMethod
    path: string
    request?: unknown
    response: unknown
}

/** The arguments of a route's client method and of its handler: its request body, if it takes one. */
export type RouteArgs<T extends RouteDef> = T extends { request: infer R } ? [req: R] : []

/** The UI's side of the contract: a method per route, taking its request body (if any) and resolving to its response. */
export type ApiClient = { [K in keyof Api]: (...args: RouteArgs<Api[K]>) => Promise<Api[K]["response"]> }

/** The body of a failed API call. */
export interface ApiErrorResponse {
    error: string
}

export interface PathRequest {
    path: string
}

export interface ExecuteRequest extends PathRequest {
    /** Plays media files in VLC, and adds subtitle files to what it's playing, instead of opening them. */
    vlc?: boolean
}

/** The file last selected in a folder, by the folder's name. */
export interface FolderSelection {
    folder: string
    file: string
}

export interface FolderRequest {
    /** A folder's name. */
    folder: string
}

export interface IVlcStatus {
    path?: string
    paused?: boolean
    playing?: boolean
    stopped?: boolean
    position?: number
    running?: boolean
}

/** What the page can call on the server over the WebSocket. */
export interface IWsApi {
    monitorVlcStatus(enabled: boolean): Promise<void>
}

/** What the server calls back on the page over the WebSocket. */
export interface IWsApiCallbacks {
    vlcStatusChanged(e: IVlcStatus): void
}
