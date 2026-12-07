import { RequestHandler } from "express"
import { logger } from "./logger"

/**
 * Express handler calling the function of `service` named in the URL (`/api/:action`) with the request's argument:
 * the JSON body of a POST, else the JSON in the `p` query parameter, else the query itself. Answers its result as JSON.
 */
export function handleServiceRequest(service: object) {
    const x: RequestHandler = async (req, res) => {
        const action = req.params["action"] as string
        const fn = (service as Record<string, (arg: unknown) => unknown>)[action]
        if (!fn) {
            res.status(404).json({ err: `No such action: ${action}` })
            return
        }
        let arg: unknown
        if (req.method === "POST") arg = req.body
        else if (req.query.p) arg = JSON.parse(req.query.p as string)
        else arg = req.query
        logger.debug(`api ${action}`)
        try {
            const result = await fn(arg)
            res.json(result ?? null)
        } catch (err) {
            logger.warn(`api ${action} failed: ${err}`, { err })
            res.status(500).json({ err: String(err) })
        }
    }
    return x
}
