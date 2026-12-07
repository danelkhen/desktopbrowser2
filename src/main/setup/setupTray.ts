import { Tray } from "electron"
import { resourcePath } from "../lib/resourcePath"
import { showMainWindow } from "./setupMainWindow"

/** Kept so the tray icon isn't garbage collected, which would remove it. */
let tray: Tray | null = null

/** The tray icon, which shows the main window when clicked. */
export function setupTray() {
    tray = new Tray(resourcePath("clapperboard-16x16.png"))
    tray.on("click", () => void showMainWindow())
}
