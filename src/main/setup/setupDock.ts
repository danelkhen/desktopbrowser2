import { app } from "electron"

/** On macOS, shows the app in the Dock only while its window is shown. */
export function setupDock() {
    const { dock } = app
    if (!dock) return
    // "show-window" and "hide-window" are the app's own events (setupMainWindow), which Electron's types don't know.
    app.on("show-window" as "ready", () => void dock.show())
    app.on("hide-window" as "ready", () => dock.hide())
}
