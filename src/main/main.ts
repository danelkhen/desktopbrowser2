import { app } from "electron"
import log from "electron-log/main"
import { baseUrl, userDataDir } from "./consts"
import { db, levelDbDir } from "./db/db"
import { importLevelDb } from "./db/importLevelDb"
import { handleSquirrelEvent } from "./lib/handleSquirrelEvent"
import { logger } from "./lib/logger"
import { setupAutoStart } from "./setup/setupAutoStart"
import { setupAutoUpdate } from "./setup/setupAutoUpdate"
import { setupDock } from "./setup/setupDock"
import { setupMainWindow } from "./setup/setupMainWindow"
import { setupShortcuts } from "./setup/setupShortcuts"
import { setupSingleInstance } from "./setup/setupSingleInstance"
import { setupTray } from "./setup/setupTray"
import { setupWebServer } from "./setup/setupWebServer"

async function start() {
    if (handleSquirrelEvent()) return
    app.setPath("userData", userDataDir)
    await app.whenReady()
    app.setAppUserModelId("danelkhen.desktopbrowser2")
    log.initialize()
    logger.info(`Starting ${app.getVersion()} at ${baseUrl}${app.isPackaged ? "" : " (dev)"}`)

    if (!setupSingleInstance()) return
    setupAutoStart()
    setupShortcuts()
    await importLevelDb({ db, dir: levelDbDir })
    await setupWebServer()
    await setupMainWindow()
    setupTray()
    setupDock()
    setupAutoUpdate()
}
void start()
