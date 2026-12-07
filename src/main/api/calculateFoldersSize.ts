import { glob } from "glob"
import { IFile } from "../../shared/IFile"
import { logger } from "../lib/logger"

let dirSizeCacheTime: number | undefined
let dirSizeCache: DirSizeCache | undefined
function getDirSizeCache() {
    const tenMinutes = 10 * 60 * 1000
    if (dirSizeCache && dirSizeCacheTime && Date.now() - dirSizeCacheTime < tenMinutes) {
        return dirSizeCache
    }
    dirSizeCache = {}
    dirSizeCacheTime = Date.now()
    return dirSizeCache
}
export async function calculateFoldersSize(folders: IFile[]): Promise<IFile[]> {
    const cache = getDirSizeCache()
    const list: IFile[] = []
    for (const file of folders) {
        try {
            if (file.isFolder && file.path) {
                file.size = await getSize(file.path, cache)
            }
        } catch (err) {
            logger.warn(`Couldn't calculate the size of ${file.path}`, { err })
        }
        list.push(file)
    }
    return list
}

export type DirSizeCache = { [path: string]: number }

async function getSize(path: string, cache: DirSizeCache = {}): Promise<number> {
    if (cache[path] !== undefined) {
        return cache[path]!
    }
    let size = 0
    try {
        const list = await glob(`${glob.escape(path)}/*`, {
            stat: true,
            withFileTypes: true,
            posix: true,
        })
        for (const item of list) {
            if (typeof item === "string") continue
            if (item.isFile() && item.size !== undefined) {
                size += item.size
            } else if (item.isDirectory() && item.fullpathPosix()) {
                const dirSize = await getSize(item.fullpathPosix(), cache)
                size += dirSize
            }
        }
    } catch (err) {
        logger.warn(`Couldn't list ${path}`, { err })
    }
    cache[path] = size
    return size
}
