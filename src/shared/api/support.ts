import { Api } from "./Api"
import { WsApi } from "./WsApi"
import { WsEvents } from "./WsEvents"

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

/** The arguments of a route's or WebSocket call's client method and of its handler: its request, if it takes one. */
export type RequestArgs<T> = T extends { request: infer R } ? [req: R] : []

/** The UI's side of the contract: a method per route, taking its request body (if any) and resolving to its response. */
export type ApiClient = { [K in keyof Api]: (...args: RequestArgs<Api[K]>) => Promise<Api[K]["response"]> }

/** The body of a failed API call. */
export interface ApiErrorResponse {
    error: string
}

/** The page's side of the WebSocket contract: a method per call, and `on` to listen to the server's events. */
export type WsApiClient = { [K in keyof WsApi]: (...args: RequestArgs<WsApi[K]>) => Promise<WsApi[K]["response"]> } & {
    /** Calls `listener` with each `name` event, until the returned function is called. */
    on<T extends keyof WsEvents>(name: T, listener: (data: WsEvents[T]) => void): () => void
}

/** A WsApi call from the page, answered with the WsResponse of the same `id`. */
export interface WsRequest {
    type: "req"
    id: number
    name: string
    req?: unknown
}

/** The server's answer to a WsRequest: the call's result, or the message of the error it failed with. */
export interface WsResponse {
    type: "res"
    id: number
    value?: unknown
    error?: string
}

/** An event the server sends the page (WsEvents). */
export interface WsEvent {
    type: "event"
    name: string
    data: unknown
}

/** What the server sends over the WebSocket. */
export type WsServerMessage = WsResponse | WsEvent
