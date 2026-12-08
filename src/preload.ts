import { contextBridge, ipcRenderer, IpcRendererEvent } from "electron"

/** What the preload script gives the page, as `window.electron`. */
const bridge = {
    /** Calls `handler` with each update message the main process sends, until the returned function is called. */
    onMessage: (handler: (text: string) => void) => {
        const listener = (_e: IpcRendererEvent, text: string) => handler(text)
        ipcRenderer.on("message", listener)
        return () => {
            ipcRenderer.removeListener("message", listener)
        }
    },
}

export type ElectronBridge = typeof bridge

contextBridge.exposeInMainWorld("electron", bridge)

declare global {
    interface Window {
        /** The preload script's API; missing when the page is opened in a browser. */
        electron?: ElectronBridge
    }
}
