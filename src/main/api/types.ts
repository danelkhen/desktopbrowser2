import { Api } from "../../shared/api/Api"
import { HttpMethod, RouteArgs, RouteDef } from "../../shared/api/types"

/** Serves one route: its method and path, as in the contract, and `handle`, given the route's request body. */
export type ApiHandler<T extends RouteDef> = Pick<T, "method" | "path"> & {
    handle(...args: RouteArgs<T>): Promise<T["response"]>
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
