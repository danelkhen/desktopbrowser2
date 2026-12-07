import { app } from "electron"

/** Whether this build updates itself: only a packaged app on Windows or macOS, which Squirrel supports. */
export function canAutoUpdate() {
    const x = app.isPackaged && (process.platform === "win32" || process.platform === "darwin")
    return x
}
