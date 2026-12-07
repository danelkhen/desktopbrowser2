import path from "path"
import { userDataDir } from "../consts"
import { createDb } from "./createDb"

/** The app's SQLite database, in its userData folder. */
export const db = createDb(path.join(userDataDir, "desktopbrowser2.db"))

/** Where earlier versions kept their LevelDB database, imported once by `importLevelDb`. */
export const levelDbDir = path.join(userDataDir, "db.level")
