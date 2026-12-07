import { BrowserWindow, autoUpdater } from "electron"
import { UpdateSourceType, updateElectronApp } from "update-electron-app"
import { githubRepo } from "../consts"
import { canAutoUpdate } from "../lib/canAutoUpdate"
import { logger } from "../lib/logger"

/**
 * Checks GitHub releases for a new version through update.electronjs.org now and every 10 minutes, asking to restart
 * once one is downloaded. Its progress shows in the tray window (`Version`).
 */
export function setupAutoUpdate() {
    if (!canAutoUpdate()) {
        logger.info("Auto-update is off: not a packaged Windows or macOS app")
        return
    }

    function send(text: string) {
        logger.info(`Auto-update: ${text}`)
        for (const win of BrowserWindow.getAllWindows()) {
            win.webContents.send("message", text)
        }
    }
    autoUpdater.on("checking-for-update", () => send("Checking for update..."))
    autoUpdater.on("update-available", () => send("Update available, downloading..."))
    autoUpdater.on("update-not-available", () => send("Up to date."))
    autoUpdater.on("update-downloaded", (_e, _notes, name) => send(`Update ${name} downloaded.`))
    autoUpdater.on("error", err => send(`Update failed: ${err.message}`))

    updateElectronApp({
        updateSource: { type: UpdateSourceType.ElectronPublicUpdateService, repo: githubRepo },
        logger: { ...logger, log: logger.info },
    })
}
