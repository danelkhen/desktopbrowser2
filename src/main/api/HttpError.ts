/** An error that should reach the UI with a specific HTTP status. */
export interface HttpError extends Error {
    status: number
}

export function isHttpError(e: unknown): e is HttpError {
    return e instanceof Error && e.name === "HttpError"
}

export function httpError(status: number, message: string) {
    const x: HttpError = Object.assign(new Error(message), { name: "HttpError", status })
    return x
}
