import { electronAPI } from "@electron-toolkit/preload"
import { contextBridge } from "electron"

// Expose Electron's API to the page through contextBridge when the context is isolated, else as a plain global.
if (process.contextIsolated) {
    contextBridge.exposeInMainWorld("electron", electronAPI)
} else {
    // @ts-expect-error (declared in preload.d.ts)
    window.electron = electronAPI
}
