import { Path } from "glob"
import path from "path"
import { IFile } from "../../shared/IFile"

export function globPathToFile(file: Path): IFile {
    const file2: IFile = {
        name: file.name,
        isFolder: file.isDirectory() ? true : undefined,
        isLink: file.isSymbolicLink() ? true : undefined,
        isFile: file.isFile() ? true : undefined,
        modified: file.mtime?.toJSON(),
        size: file.isFile() ? file.size : undefined,
        isHidden: file.name?.startsWith("."),
        ext: path.posix.extname(file.name),
        path: normalizeGlobFullpathPosix(file.fullpathPosix()),
    }
    return file2
}

function normalizeGlobFullpathPosix(s: string) {
    if (s.startsWith("//?")) return s.replace("//?", "")
    return s
}
