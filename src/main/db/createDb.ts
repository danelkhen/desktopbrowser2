import fs from "node:fs"
import path from "node:path"
import { DatabaseSync } from "node:sqlite"

/** Schema changes, in order; the database's `user_version` counts how many have been applied. */
const migrations = [`create table folder_selection (folder text primary key, file text not null) strict`]

/**
 * Opens the app's SQLite database at `file`, applying any schema changes it doesn't have yet.
 * Folder selections remember which file was last selected in a folder, keyed by the folder's name.
 */
export function createDb(file: string) {
    // SQLite creates the file but not its folder, which a new userData folder may not have yet.
    fs.mkdirSync(path.dirname(file), { recursive: true })
    const db = new DatabaseSync(file)
    migrate(db)

    const selectMany = db.prepare(
        "select folder, file from folder_selection where folder in (select value from json_each(?))"
    )
    const upsert = db.prepare(
        "insert into folder_selection (folder, file) values (?, ?) on conflict (folder) do update set file = excluded.file"
    )
    const remove = db.prepare("delete from folder_selection where folder = ?")
    const count = db.prepare("select count(*) as n from folder_selection")

    /** The selected file of each of `folders` that has one, by folder name. */
    function getFolderSelections(folders: string[]) {
        const rows = selectMany.all(JSON.stringify(folders)) as { folder: string; file: string }[]
        const x = Object.fromEntries(rows.map(t => [t.folder, t.file]))
        return x
    }

    function saveFolderSelection({ folder, file }: { folder: string; file: string }) {
        upsert.run(folder, file)
    }

    function deleteFolderSelection(folder: string) {
        remove.run(folder)
    }

    /** Saves many folder selections in one transaction. */
    function saveFolderSelections(selections: Record<string, string>) {
        db.exec("begin")
        try {
            for (const [folder, file] of Object.entries(selections)) {
                upsert.run(folder, file)
            }
            db.exec("commit")
        } catch (err) {
            db.exec("rollback")
            throw err
        }
    }

    function countFolderSelections() {
        const row = count.get() as { n: number }
        return row.n
    }

    return {
        getFolderSelections,
        saveFolderSelection,
        deleteFolderSelection,
        saveFolderSelections,
        countFolderSelections,
        close: () => db.close(),
    }
}

export type Db = ReturnType<typeof createDb>

function migrate(db: DatabaseSync) {
    const row = db.prepare("pragma user_version").get() as { user_version: number }
    const pending = migrations.slice(row.user_version)
    if (!pending.length) return
    db.exec("begin")
    try {
        for (const sql of pending) {
            db.exec(sql)
        }
        db.exec(`pragma user_version = ${migrations.length}`)
        db.exec("commit")
    } catch (err) {
        db.exec("rollback")
        throw err
    }
}
