import { Tray } from "electron"
import trayIcon from "../../../resources/clapperboard-16x16.png?asset"
import { showMainWindow } from "./setupMainWindow"

/** Kept so the tray icon isn't garbage collected, which would remove it. */
let tray: Tray | null = null

/** The tray icon, which shows the main window when clicked. */
export function setupTray() {
    tray = new Tray(trayIcon)
    tray.on("click", () => void showMainWindow())
}
