import { useState } from "react"
import { Version } from "../Version"
import { api } from "../services/api"

const btn = "block w-full cursor-pointer rounded px-4 py-2 text-center text-sm font-medium uppercase hover:bg-white/8"

/** The small window the tray icon opens. */
export function Tray() {
    const [status, setStatus] = useState<string>()

    async function checkForUpdates() {
        const res = await api.checkForUpdates()
        setStatus(JSON.stringify(res))
    }

    return (
        <div className="flex flex-col gap-1 p-2 text-selection">
            <a href="/" target="_blank" rel="noreferrer" className={btn}>
                Open
            </a>
            <button type="button" className={btn} onClick={() => api.appHide()}>
                Close
            </button>
            <button type="button" className={btn} onClick={() => api.appExit()}>
                Exit
            </button>
            <button type="button" className={btn} onClick={() => void checkForUpdates()}>
                Check for updates
            </button>
            <div className="text-fg">{status}</div>
            <Version />
        </div>
    )
}
