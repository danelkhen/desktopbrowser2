import { Level } from "level"
import * as path from "path"
import { config } from "./config"

const database2 = path.join(config.userDataDir, "db.level")
export const levelDb = new Level<string, unknown>(database2, { valueEncoding: "json" })
export const db = {
    // files: levelDb.sublevel<string, IFileMeta>("files", { valueEncoding: "json" }),
    folderSelection: levelDb.sublevel<string, string>("folderSelection", {}),
    getFolderSelections: async (keys: string[]) => {
        const values = await db.folderSelection.getMany(keys)
        const x: Record<string, string> = {}
        keys.forEach((key, i) => {
            const value = values[i]
            if (value) x[key] = value
        })
        return x
    },
}
