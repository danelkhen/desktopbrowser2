import log from "electron-log/main"

type Level = "debug" | "info" | "warn" | "error"

/**
 * The main process's log, written to the console and electron-log's file. The message reads well on its own, a whole
 * line with its details in it; `data` is only for extra details that don't belong in it, e.g. `{ err }`.
 */
export const logger = {
    debug: (msg: string, data?: unknown) => write("debug", msg, data),
    info: (msg: string, data?: unknown) => write("info", msg, data),
    warn: (msg: string, data?: unknown) => write("warn", msg, data),
    error: (msg: string, data?: unknown) => write("error", msg, data),
}

function write(level: Level, msg: string, data: unknown) {
    if (data) {
        log[level](msg, data)
        return
    }
    log[level](msg)
}
