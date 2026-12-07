import { electronApp, is } from "@electron-toolkit/utils"
import { app } from "electron"
import log from "electron-log/main"
import { baseUrl } from "./config"
import { db, levelDbDir } from "./db/db"
import { importLevelDb } from "./db/importLevelDb"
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
    await app.whenReady()
    electronApp.setAppUserModelId("danelkhen.desktopbrowser2")
    log.initialize()
    logger.info(`Starting ${app.getVersion()} at ${baseUrl}${is.dev ? " (dev)" : ""}`)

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
