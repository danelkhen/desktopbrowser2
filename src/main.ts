import { app } from "electron"
import log from "electron-log/main"
import { baseUrl, userDataDir } from "./main/consts"
import { db, levelDbDir } from "./main/db/db"
import { importLevelDb } from "./main/db/importLevelDb"
import { handleSquirrelEvent } from "./main/lib/handleSquirrelEvent"
import { logger } from "./main/lib/logger"
import { setupAutoStart } from "./main/setup/setupAutoStart"
import { setupAutoUpdate } from "./main/setup/setupAutoUpdate"
import { setupDock } from "./main/setup/setupDock"
import { setupMainWindow } from "./main/setup/setupMainWindow"
import { setupShortcuts } from "./main/setup/setupShortcuts"
import { setupSingleInstance } from "./main/setup/setupSingleInstance"
import { setupTray } from "./main/setup/setupTray"
import { setupWebServer } from "./main/setup/setupWebServer"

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
