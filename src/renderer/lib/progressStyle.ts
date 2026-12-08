import { CSSProperties } from "react"

/** The CSS variables the `progress-fill` utility (src/renderer.css) draws a playing position from. */
export function progressStyle({ position, start }: { position?: number; start?: string }) {
    const x = {
        "--progress": `${Math.round((position ?? 0) * 100)}%`,
        ...(start ? { "--progress-start": start } : {}),
    } as CSSProperties
    return x
}
