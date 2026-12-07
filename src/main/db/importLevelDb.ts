import fs from "fs/promises"
import { Level } from "level"
import { logger } from "../lib/logger"
import { Db } from "./createDb"

/**
 * Copies the folder selections from the LevelDB database earlier versions kept in `dir` into `db`, then renames
 * `dir` to `<dir>.migrated` so it's imported only once. Does nothing when there is no such folder.
 */
export async function importLevelDb({ db, dir }: { db: Db; dir: string }) {
    const stat = await fs.stat(dir).catch(() => null)
    if (!stat?.isDirectory()) return

    const level = new Level<string, string>(dir, { valueEncoding: "utf8" })
    const selections: Record<string, string> = {}
    try {
        const sub = level.sublevel<string, string>("folderSelection", { valueEncoding: "utf8" })
        for await (const [key, value] of sub.iterator()) {
            if (value) selections[key] = value
        }
    } finally {
        await level.close()
    }

    db.saveFolderSelections(selections)
    await fs.rename(dir, `${dir}.migrated`)
    logger.info(`Imported ${Object.keys(selections).length} folder selections from ${dir}`)
}
