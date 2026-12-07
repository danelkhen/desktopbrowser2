import { IFile } from "../../shared/IFile"
import { IListFilesReq } from "../../shared/IListFilesReq"
import { orderBy } from "../lib/orderBy"
import { calculateFoldersSize } from "./calculateFoldersSize"

export async function applyFiltersAndSorting(files: IFile[], req: IListFilesReq): Promise<IFile[]> {
    if (!req.hidden) {
        files = files.filter(t => !t.isHidden)
    }
    if (req.hideFolders) {
        files = files.filter(t => !t.isFolder)
    }
    if (req.hideFiles) {
        files = files.filter(t => t.isFolder)
    }
    const sort = req.sort ?? {}
    if (Object.keys(sort).length) {
        files = orderBy(files, Object.keys(sort) as (keyof IFile)[], Object.values(sort))
    }
    return files
}

export async function applySelectionFiltersAndFolderSizes(
    files: IFile[],
    req: IListFilesReq,
    selections: Record<string, string>
): Promise<IFile[]> {
    if (req.hideWatched) {
        files = files.filter(t => !selections[t.name])
    }
    if (req.folderSize && !req.hideFolders) {
        files = await calculateFoldersSize(files)
    }
    return files
}
