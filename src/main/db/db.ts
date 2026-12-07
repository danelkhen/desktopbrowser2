import path from "path"
import { config } from "../config"
import { createDb } from "./createDb"

/** The app's SQLite database, in its userData folder. */
export const db = createDb(path.join(config.userDataDir, "desktopbrowser2.db"))

/** Where earlier versions kept their LevelDB database, imported once by `importLevelDb`. */
export const levelDbDir = path.join(config.userDataDir, "db.level")
