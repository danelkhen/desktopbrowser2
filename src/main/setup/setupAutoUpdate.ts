import { app } from "electron"
import log from "electron-log/main"
import { autoUpdater } from "electron-updater"
import { logger } from "../lib/logger"
import { showMainWindow } from "./setupMainWindow"

/** Checks GitHub releases for a new version once the app is ready, showing its progress in the main window. */
export function setupAutoUpdate() {
    autoUpdater.logger = log

    async function sendStatusToWindow(text: string) {
        logger.info(`Auto-update: ${text}`)
        const win = await showMainWindow()
        win.webContents.send("message", text)
    }

    autoUpdater.on("checking-for-update", () => void sendStatusToWindow("Checking for update..."))
    autoUpdater.on("update-available", () => void sendStatusToWindow("Update available."))
    autoUpdater.on("update-not-available", () => void sendStatusToWindow("Update not available."))
    autoUpdater.on("error", err => void sendStatusToWindow(`Error in auto-updater. ${err}`))
    autoUpdater.on("download-progress", t => {
        void sendStatusToWindow(
            `Download speed: ${t.bytesPerSecond} - Downloaded ${t.percent}% (${t.transferred}/${t.total})`
        )
    })
    autoUpdater.on("update-downloaded", async () => {
        await sendStatusToWindow("Update downloaded")
        if (process.platform === "darwin") return
        await sendStatusToWindow("Quitting and installing...")
        autoUpdater.quitAndInstall(true, true)
    })

    async function check() {
        await app.whenReady()
        await sendStatusToWindow(app.getVersion())
        const res = await autoUpdater.checkForUpdatesAndNotify()
        await sendStatusToWindow(JSON.stringify(res || "no res"))
    }
    void check()
}
