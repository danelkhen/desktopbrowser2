import { Api } from "../../shared/api/Api"
import { WsApi } from "../../shared/api/WsApi"
import { WsEvents } from "../../shared/api/WsEvents"
import { HttpMethod, RequestArgs, RouteDef } from "../../shared/api/support"

/** Serves one route: its method and path, as in the contract, and `handle`, given the route's request body. */
export type ApiHandler<T extends RouteDef> = Pick<T, "method" | "path"> & {
    handle(...args: RequestArgs<T>): Promise<T["response"]>
}

/** The server's side of the contract: a handler for every route, under the route's name. */
export type ApiHandlers = { [K in keyof Api]: ApiHandler<Api[K]> }

/** What every route's handler has in common, which is all createApiRouter needs to register them. */
export interface RouteHandler {
    method: HttpMethod
    path: string
    // A method rather than a function property, so that each route's handler, with its own request type, is one.
    handle(req?: unknown): Promise<unknown>
}

/** The server's side of the WebSocket contract: a handler for every call, given its request. */
export type WsHandlers = { [K in keyof WsApi]: (...args: RequestArgs<WsApi[K]>) => Promise<WsApi[K]["response"]> }

/** Sends the page a `name` event (WsEvents). */
export type WsEmit = <T extends keyof WsEvents>(name: T, data: WsEvents[T]) => void

/** One page's WebSocket connection: the handlers for its calls, and `close`, called when it closes. */
export interface WsConnection {
    handlers: WsHandlers
    close: () => void
}
