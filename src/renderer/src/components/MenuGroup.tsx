import { ReactNode, useEffect, useRef, useState } from "react"
import { cx } from "../lib/cx"
import { ToolbarGroup } from "./ToolbarGroup"

/**
 * Menu items behind a toolbar button that opens them in a popup, closing again on a click outside or on an item.
 * `inline` shows them in the toolbar instead. `header` draws the button, given the function that opens and closes it.
 */
export function MenuGroup({
    header,
    inline,
    children,
}: {
    header: (toggle: () => void) => ReactNode
    inline?: boolean
    children: ReactNode
}) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!open) return
        function onMouseDown(e: MouseEvent) {
            if (ref.current?.contains(e.target as Node)) return
            setOpen(false)
        }
        window.addEventListener("mousedown", onMouseDown)
        return () => window.removeEventListener("mousedown", onMouseDown)
    }, [open])

    if (inline) return <ToolbarGroup>{children}</ToolbarGroup>

    return (
        <div ref={ref} className="relative flex">
            {header(() => setOpen(t => !t))}
            {open && (
                <div
                    onClick={() => setOpen(false)}
                    className={cx(
                        "absolute top-full left-0 z-50 mt-1 flex min-w-40 flex-col rounded bg-popup py-2 shadow-lg",
                        "*:rounded-none *:border-0"
                    )}
                >
                    {children}
                </div>
            )}
        </div>
    )
}
