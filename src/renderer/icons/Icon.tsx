import { ReactNode } from "react"
import { cx } from "../lib/cx"

/** The frame every icon draws in: 1.5em square (as the text around it scales), in the text's colour. */
export function Icon({
    viewBox = "0 0 24 24",
    className,
    children,
}: {
    viewBox?: string
    className?: string
    children: ReactNode
}) {
    return (
        <svg viewBox={viewBox} fill="currentColor" aria-hidden className={cx("size-[1.5em] shrink-0", className)}>
            {children}
        </svg>
    )
}
