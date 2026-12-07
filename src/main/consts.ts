import { app } from "electron"
import path from "path"

/** The port of the app's web server, which serves the API and the UI. */
export const serverPort = 7779

/** Vite's dev server for the UI under `pnpm start`; undefined in a build. */
export const devServerUrl = MAIN_WINDOW_VITE_DEV_SERVER_URL

/** Where the app's windows load the UI from: Vite's dev server under `pnpm start`, else the app's own server. */
export const baseUrl = devServerUrl || `http://localhost:${serverPort}`

/** The built UI. */
export const rendererDir = path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}`)

/**
 * The app's data folder, e.g. ~/Library/Application Support/desktopbrowser2, or `USER_DATA_DIR` when set, to try
 * things without touching the real data.
 */
export const userDataDir = process.env["USER_DATA_DIR"]
    ? path.resolve(process.env["USER_DATA_DIR"])
    : app.getPath("userData")

/** The GitHub repository releases are published to and updates come from. */
export const githubRepo = "danelkhen/desktopbrowser2"
