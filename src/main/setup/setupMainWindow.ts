import { BrowserWindow, app, shell } from "electron"
import path from "path"
import icon from "../../../resources/icon.png?asset"
import { baseUrl } from "../config"
import { logger } from "../lib/logger"

let quitting = false

/**
 * The app's small window (the tray page). Closing it only hides it, until the app quits; links it opens go to the
 * default browser.
 */
export async function setupMainWindow() {
    const win = new BrowserWindow({
        autoHideMenuBar: true,
        ...(process.platform === "linux" ? { icon } : {}),
        webPreferences: {
            preload: path.join(__dirname, "../preload/preload.js"),
            sandbox: false,
        },
        width: 300,
        height: 300,
        show: false,
        frame: true,
    })

    win.webContents.setWindowOpenHandler(details => {
        void shell.openExternal(details.url)
        return { action: "deny" }
    })

    app.on("before-quit", () => {
        quitting = true
    })

    win.on("close", e => {
        if (quitting) return
        e.preventDefault()
        win.hide()
        app.emit("hide-window")
    })

    await win.loadURL(`${baseUrl}/!/tray`)
    app.on("activate", () => void showMainWindow())
    return win
}

/** Shows the main window, creating it first when there is none. */
export async function showMainWindow() {
    logger.debug("Showing the main window")
    const win = BrowserWindow.getAllWindows()[0] ?? (await setupMainWindow())
    win.show()
    app.emit("show-window")
    return win
}
