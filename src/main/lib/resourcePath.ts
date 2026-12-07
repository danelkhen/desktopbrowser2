import { app } from "electron"
import path from "path"

/** A file of the repo's `resources` folder, which packaging puts in the app's resources folder (`extraResource`). */
export function resourcePath(name: string) {
    const dir = app.isPackaged ? process.resourcesPath : app.getAppPath()
    const x = path.join(dir, "resources", name)
    return x
}
