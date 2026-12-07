import { ElectronAPI } from "@electron-toolkit/preload"

declare global {
    interface Window {
        /** Electron's API, from the preload script; missing when the page is opened in a browser. */
        electron?: ElectronAPI
    }
}
