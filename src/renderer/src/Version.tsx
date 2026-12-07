import { useEffect, useState } from "react"

/** The app's version, and the update messages the main process sends while this shows. */
export function Version() {
    const [messages, setMessages] = useState<string[]>([])
    useEffect(() => {
        // Only Electron windows have the preload API; a browser tab just shows the version.
        if (!window.electron) return
        const off = window.electron.ipcRenderer.on("message", (_event, text) => {
            setMessages(t => [...t, text])
        })
        return () => {
            off()
        }
    }, [])
    return (
        <div className="p-2 text-sm text-muted">
            Current version: <span id="version">v{APP_VERSION}</span>
            <div className="max-h-[200px] overflow-auto">
                {messages.map((message, i) => (
                    <div key={i}>{message}</div>
                ))}
            </div>
        </div>
    )
}
