import { ErrorRequestHandler } from "express"
import { ApiErrorResponse } from "../../shared/api/support"
import { logger } from "../lib/logger"
import { isHttpError } from "./HttpError"

/** Answers a failed API call with an ApiErrorResponse: an HttpError chooses the status, any other error answers 500. */
export const apiErrorHandler: ErrorRequestHandler = (err, req, res, _next) => {
    const status = isHttpError(err) ? err.status : 500
    const error = err instanceof Error ? err.message : String(err)
    logger.warn(`API ${req.method} ${req.originalUrl} failed (${status}): ${error}`, { err })
    const body: ApiErrorResponse = { error }
    res.status(status).json(body)
}
