import { CSSProperties, ReactNode } from "react"
import { Link } from "react-router"
import { cx } from "../lib/cx"

/**
 * A toolbar or menu entry: an app link (`to`), an external link opened in a new window (`href`), or a button
 * (`onClick`), with an optional icon before its text. `selected` marks a setting that is on.
 */
export function MenuItem({
    to,
    href,
    onClick,
    disabled,
    selected,
    icon,
    children,
    className,
    style,
}: {
    to?: string
    href?: string
    onClick?: () => unknown
    disabled?: boolean
    selected?: boolean
    icon?: ReactNode
    children?: ReactNode
    className?: string
    style?: CSSProperties
}) {
    const cls = cx(
        "flex items-center gap-2.5 border border-line px-4 py-1.5",
        "text-[10px] leading-[1.75] whitespace-nowrap",
        selected ? "bg-selection text-white hover:bg-selection-light" : "text-muted hover:bg-white/8",
        disabled ? "pointer-events-none opacity-40" : "cursor-pointer",
        className
    )
    const content = (
        <>
            {icon}
            {children}
        </>
    )
    if (to && !disabled) {
        return (
            <Link to={to} className={cls} style={style}>
                {content}
            </Link>
        )
    }
    if (href && !disabled) {
        return (
            <a href={href} target="_blank" rel="noreferrer" className={cls} style={style}>
                {content}
            </a>
        )
    }
    return (
        <button type="button" disabled={disabled} onClick={onClick} className={cls} style={style}>
            {content}
        </button>
    )
}
