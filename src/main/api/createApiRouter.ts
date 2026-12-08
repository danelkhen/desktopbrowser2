import { Router } from "express"
import { HttpMethod } from "../../shared/api/support"
import { logger } from "../lib/logger"
import { apiErrorHandler } from "./apiErrorHandler"
import { httpError } from "./HttpError"
import { ApiHandlers, RouteHandler } from "./types"

const routerMethods: Record<HttpMethod, "get" | "post" | "put" | "delete"> = {
    GET: "get",
    POST: "post",
    PUT: "put",
    DELETE: "delete",
}

/**
 * Serves every route of the contract with its handler, at the route's method and path, answering its result as JSON
 * (204 when it returns nothing). Throw an HttpError to choose the status; any other error answers 500.
 */
export function createApiRouter(handlers: ApiHandlers) {
    const router = Router()
    const routes: RouteHandler[] = Object.values(handlers)

    for (const route of routes) {
        router[routerMethods[route.method]](route.path, async (req, res) => {
            logger.debug(`API ${route.method} ${route.path}`)
            const result = await route.handle(req.body)
            // Compared, not a falsy check: a result of "", 0 or false is still sent.
            if (result === undefined) res.status(204).end()
            else res.json(result)
        })
    }
    router.use(req => {
        throw httpError(404, `No such API route: ${req.method} ${req.path}`)
    })
    router.use(apiErrorHandler)

    return router
}
