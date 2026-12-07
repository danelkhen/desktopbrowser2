import { useRef, useState } from "react"
import { IFile } from "../../../shared/IFile"
import { cx } from "../lib/cx"
import { sleep } from "../lib/sleep"

const clearMs = 2000

/**
 * An input that catches typing anywhere in the list (keys are sent to it), selects the first file whose name contains
 * what was typed, and clears itself after a moment. It is invisible while empty.
 */
export function QuickFind({ allFiles, onFindFiles }: { allFiles: IFile[]; onFindFiles: (files: IFile[]) => void }) {
    const [value, setValue] = useState("")
    const versionRef = useRef(0)

    function onChange(v: string) {
        versionRef.current++
        setValue(v)
        if (!v) return
        quickFind(v)
        void scheduleClear()
    }

    async function scheduleClear() {
        const version = versionRef.current
        await sleep(clearMs)
        if (version !== versionRef.current) return
        onChange("")
    }

    function quickFind(v: string) {
        const s = v.toLowerCase()
        const file = allFiles.find(t => t.name.toLowerCase().includes(s))
        if (!file) return
        onFindFiles([file])
    }

    return (
        <input
            id="tbQuickFind"
            value={value}
            onChange={e => onChange(e.currentTarget.value)}
            className={cx(
                "absolute top-0 right-0 border-0 bg-transparent px-2 py-1 text-white outline-none",
                value ? "z-10 opacity-100" : "-z-10 opacity-0"
            )}
        />
    )
}
