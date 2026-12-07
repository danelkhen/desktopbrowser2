import { app } from "electron"
import path from "path"

/**
 * Starts the app at login, in a build. On Windows it starts through Squirrel's Update.exe, as the app's own folder
 * changes with every update.
 */
export function setupAutoStart() {
    if (!app.isPackaged) return
    if (process.platform === "win32") {
        const updateExe = path.resolve(path.dirname(process.execPath), "..", "Update.exe")
        const exe = path.basename(process.execPath)
        app.setLoginItemSettings({ openAtLogin: true, path: updateExe, args: ["--processStart", `"${exe}"`] })
        return
    }
    app.setLoginItemSettings({ openAtLogin: true })
}
