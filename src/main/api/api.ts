import { BrowserWindow, app, autoUpdater, shell } from "electron"
import { serverPort } from "../consts"
import { canAutoUpdate } from "../lib/canAutoUpdate"
import { logger } from "../lib/logger"
import fs from "fs/promises"
import path from "path"
import url from "url"
import { Api, IVlcStatus } from "../../shared/Api"
import { IFile } from "../../shared/IFile"
import { IListFilesRes } from "../../shared/IListFilesRes"
import { isMediaFile, isSubtitlesFile } from "../../shared/isMediaFile"
import { VlcPlaylistNode, VlcStatus } from "../../shared/vlc"
import { connectOrOpenVlc, connectToVlc, vlcAddSubtitles, vlcPlay } from "../lib/vlc"
import { db } from "../db/db"
import { applyPaging } from "./applyPaging"
import { applyFiltersAndSorting, applySelectionFiltersAndFolderSizes } from "./applyRequest"
import { getFile } from "./getFile"
import { getFileRelatives } from "./getFileRelatives"
import { getFiles } from "./getFiles"
import { toCurrentPlatformPath } from "./toCurrentPlatformPath"

export const api: Api = {
    openVlc: async () => {
        await connectOrOpenVlc()
        return await api.vlcStatus()
    },
    vlcStatus: async () => {
        const vlc = await connectToVlc()
        if (!vlc) return {}
        const [status, playlist] = (await vlc.updateAll()) as [VlcStatus | undefined, VlcPlaylistNode | undefined]
        if (!status) {
            return {}
        }
        const playlist2 = playlist?.children?.find(t => t.name === "Playlist")?.children
        const current = playlist2?.find(t => t.current)
        const path = current?.uri ? url.fileURLToPath(current.uri) : undefined
        const state = status?.state
        const position = status?.position

        const res: IVlcStatus = {
            running: true,
            path,
            position,
            playing: state === "playing" || undefined,
            paused: state === "paused" || undefined,
            stopped: state === "stopped" || undefined,
        }
        return res
    },
    saveFolderSelection: async req => {
        db.saveFolderSelection({ folder: req.key, file: req.value })
    },
    deleteFolderSelection: async ({ key }) => {
        db.deleteFolderSelection(key)
    },
    listFiles: async req => {
        if (!req.path) {
            throw new Error("Path is required")
        }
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
    execute: async req => {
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
    explore: async req => {
        const p = toCurrentPlatformPath(req.path)
        logger.info(`Show in folder: ${p}`)
        await shell.showItemInFolder(p)
    },
    del: async req => {
        const path = toCurrentPlatformPath(req.path)
        const stat = await fs.lstat(path).catch(() => null)
        if (!stat) return
        if (await stat.isFile()) {
            await fs.unlink(path)
            return
        }
        if (await stat.isDirectory()) {
            if (path.split("/").length <= 2)
                throw new Error(
                    "Delete protection, cannot delete path so short, should be at least depth of 3 levels or more"
                )
            await fs.rm(path, { recursive: true, force: true })
        }
    },
    trash: async req => {
        const path = toCurrentPlatformPath(req.path)
        logger.info(`Trash: ${path}`)
        await shell.trashItem(path)
    },

    appInspect: async () => {
        const win = BrowserWindow.getFocusedWindow()
        win?.webContents.openDevTools({ mode: "detach" })
    },
    appOpen: () => {
        return shell.openExternal(`http://localhost:${serverPort}`)
    },
    appExit: async () => {
        return app.quit()
    },
    checkForUpdates: async () => {
        if (!canAutoUpdate()) return "Updates are only checked in a packaged Windows or macOS app."
        // Progress is sent to the tray window as it happens (setupAutoUpdate).
        autoUpdater.checkForUpdates()
        return "Checking for updates..."
    },
    appGetVersion: async () => {
        return app.getVersion()
    },
    appHide: async () => {
        BrowserWindow.getAllWindows().forEach(t => t.hide())
    },
}
