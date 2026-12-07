import { app } from "electron"

/** In development F12 toggles DevTools; in a build Ctrl/Cmd+R doesn't reload the page. */
export function setupShortcuts() {
    app.on("browser-window-created", (_e, win) => {
        win.webContents.on("before-input-event", (event, input) => {
            if (input.type !== "keyDown") return
            if (!app.isPackaged && input.code === "F12") {
                win.webContents.toggleDevTools()
                event.preventDefault()
                return
            }
            if (app.isPackaged && input.code === "KeyR" && (input.control || input.meta)) {
                event.preventDefault()
            }
        })
    })
}
