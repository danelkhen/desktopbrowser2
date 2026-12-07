import { cx } from "../lib/cx"

/** Buttons for the pages of a list: the first, the last and those around the current one (`page`, 1-based). */
export function Pagination({
    count,
    page,
    onChange,
}: {
    count: number
    page: number
    onChange: (page: number) => void
}) {
    const items = pageItems({ count, page })
    const btn = "flex size-8 items-center justify-center rounded-full text-sm text-muted"
    return (
        <nav className="flex flex-1 items-center justify-end">
            <button
                type="button"
                disabled={page <= 1}
                onClick={() => onChange(page - 1)}
                className={cx(btn, "cursor-pointer hover:bg-white/8 disabled:cursor-default disabled:opacity-40")}
            >
                ‹
            </button>
            {items.map((item, i) =>
                item ? (
                    <button
                        key={i}
                        type="button"
                        onClick={() => onChange(item)}
                        className={cx(
                            btn,
                            "cursor-pointer",
                            item === page ? "bg-white/16 text-white" : "hover:bg-white/8"
                        )}
                    >
                        {item}
                    </button>
                ) : (
                    <span key={i} className={btn}>
                        …
                    </span>
                )
            )}
            <button
                type="button"
                disabled={page >= count}
                onClick={() => onChange(page + 1)}
                className={cx(btn, "cursor-pointer hover:bg-white/8 disabled:cursor-default disabled:opacity-40")}
            >
                ›
            </button>
        </nav>
    )
}

/** The page numbers to show, with `null` where pages are left out. */
function pageItems({ count, page }: { count: number; page: number }) {
    const pages = [...new Set([1, page - 1, page, page + 1, count])].filter(t => t >= 1 && t <= count)
    pages.sort((a, b) => a - b)
    const x: (number | null)[] = []
    pages.forEach((p, i) => {
        const prev = pages[i - 1]
        if (prev && p - prev > 1) x.push(null)
        x.push(p)
    })
    return x
}
