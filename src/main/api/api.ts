import { BrowserWindow, app, autoUpdater, shell } from "electron"
import fs from "fs/promises"
import path from "path"
import url from "url"
import { IFile } from "../../shared/IFile"
import { IListFilesRes } from "../../shared/IListFilesRes"
import { isMediaFile, isSubtitlesFile } from "../../shared/isMediaFile"
import { serverPort } from "../consts"
import { db } from "../db/db"
import { canAutoUpdate } from "../lib/canAutoUpdate"
import { logger } from "../lib/logger"
import { connectOrOpenVlc, vlcAddSubtitles, vlcPlay } from "../lib/vlc"
import { applyPaging } from "./applyPaging"
import { applyFiltersAndSorting, applySelectionFiltersAndFolderSizes } from "./applyRequest"
import { getFile } from "./getFile"
import { getFileRelatives } from "./getFileRelatives"
import { getFiles } from "./getFiles"
import { getVlcStatus } from "./getVlcStatus"
import { httpError } from "./HttpError"
import { toCurrentPlatformPath } from "./toCurrentPlatformPath"
import { ApiHandlers } from "./types"

/** The server's handlers for every route of the contract (`Api`). */
export const api: ApiHandlers = {
    listFiles: {
        method: "POST",
        path: "/files/list",
        handle: async req => {
            if (!req.path) throw httpError(400, "Path is required")
            const file = await getFile(req.path)
            if (!file) {
                const res: IListFilesRes = {
                    fileNotFound: true,
                    file: { name: path.posix.basename(req.path), isFolder: true, path: req.path },
                    files: [],
                    parent: {
                        name: path.posix.basename(path.posix.dirname(req.path)),
                        isFolder: true,
                        path: path.posix.dirname(req.path),
                    },
                }
                return res
            }

            const { next, parent, prev } = await getFileRelatives(req.path)
            let files: IFile[] = []
            if (file.isFolder) {
                files = await getFiles(req)
                files = await applyFiltersAndSorting(files, req)
            }
            const contextFiles = [parent, next, prev, file, ...files].filter(t => !!t) as IFile[]
            const selections = db.getFolderSelections(contextFiles.map(t => t!.name))
            files = await applySelectionFiltersAndFolderSizes(files, req, selections)
            files = applyPaging(files, req)

            const res: IListFilesRes = {
                file: file,
                files: files,
                next,
                parent,
                prev,
                selections,
            }
            return res
        },
    },
    execute: {
        method: "POST",
        path: "/files/execute",
        handle: async req => {
            const filename = toCurrentPlatformPath(req.path)
            if (req.vlc) {
                if (isMediaFile(filename)) {
                    logger.info(`VLC play: ${filename}`)
                    await vlcPlay(filename)
                    return
                }
                if (isSubtitlesFile(filename)) {
                    logger.info(`VLC add subtitles: ${filename}`)
                    await vlcAddSubtitles(filename)
                    return
                }
            }
            logger.info(`Open: ${filename}`)

            const url2 = process.platform === "win32" ? filename : url.pathToFileURL(filename).toString()
            await shell.openExternal(url2)
        },
    },
    explore: {
        method: "POST",
        path: "/files/explore",
        handle: async req => {
            const p = toCurrentPlatformPath(req.path)
            logger.info(`Show in folder: ${p}`)
            shell.showItemInFolder(p)
        },
    },
    del: {
        method: "POST",
        path: "/files/delete",
        handle: async req => {
            const path = toCurrentPlatformPath(req.path)
            const stat = await fs.lstat(path).catch(() => null)
            if (!stat) return
            if (stat.isFile()) {
                await fs.unlink(path)
                return
            }
            if (stat.isDirectory()) {
                if (path.split("/").length <= 2)
                    throw httpError(
                        400,
                        "Delete protection, cannot delete path so short, should be at least depth of 3 levels or more"
                    )
                await fs.rm(path, { recursive: true, force: true })
            }
        },
    },
    trash: {
        method: "POST",
        path: "/files/trash",
        handle: async req => {
            const path = toCurrentPlatformPath(req.path)
            logger.info(`Trash: ${path}`)
            await shell.trashItem(path)
        },
    },
    saveFolderSelection: {
        method: "PUT",
        path: "/selections",
        handle: async req => db.saveFolderSelection(req),
    },
    deleteFolderSelection: {
        method: "DELETE",
        path: "/selections",
        handle: async req => db.deleteFolderSelection(req.folder),
    },
    vlcStatus: { method: "GET", path: "/vlc/status", handle: getVlcStatus },
    openVlc: {
        method: "POST",
        path: "/vlc/open",
        handle: async () => {
            await connectOrOpenVlc()
            return getVlcStatus()
        },
    },
    appGetVersion: { method: "GET", path: "/app/version", handle: async () => app.getVersion() },
    checkForUpdates: {
        method: "POST",
        path: "/app/check-for-updates",
        handle: async () => {
            if (!canAutoUpdate()) return "Updates are only checked in a packaged Windows or macOS app."
            // Progress is sent to the tray window as it happens (setupAutoUpdate).
            autoUpdater.checkForUpdates()
            return "Checking for updates..."
        },
    },
    appInspect: {
        method: "POST",
        path: "/app/inspect",
        handle: async () => {
            const win = BrowserWindow.getFocusedWindow()
            win?.webContents.openDevTools({ mode: "detach" })
        },
    },
    appOpen: {
        method: "POST",
        path: "/app/open",
        handle: () => shell.openExternal(`http://localhost:${serverPort}`),
    },
    appHide: {
        method: "POST",
        path: "/app/hide",
        handle: async () => BrowserWindow.getAllWindows().forEach(t => t.hide()),
    },
    appExit: { method: "POST", path: "/app/exit", handle: async () => app.quit() },
}
