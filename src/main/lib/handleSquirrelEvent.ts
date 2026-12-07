import { spawn } from "child_process"
import { app } from "electron"
import path from "path"

/**
 * On Windows, the Squirrel installer runs the app with `--squirrel-install` and the like, to create or remove its
 * shortcuts; this does that and quits. Returns whether it did, so startup can stop there.
 */
export function handleSquirrelEvent() {
    if (process.platform !== "win32") return false
    const cmd = process.argv[1]
    const target = path.basename(process.execPath)
    if (cmd === "--squirrel-install" || cmd === "--squirrel-updated") {
        runUpdateExe([`--createShortcut=${target}`])
        return true
    }
    if (cmd === "--squirrel-uninstall") {
        runUpdateExe([`--removeShortcut=${target}`])
        return true
    }
    if (cmd === "--squirrel-obsolete") {
        app.quit()
        return true
    }
    return false
}

function runUpdateExe(args: string[]) {
    const updateExe = path.resolve(path.dirname(process.execPath), "..", "Update.exe")
    spawn(updateExe, args, { detached: true }).on("close", () => app.quit())
}
