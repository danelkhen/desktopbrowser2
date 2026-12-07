import React from "react"
import { isWin } from "./isWin"
import { iterableFirst } from "./iterableFirst"
import { iterableLast } from "./iterableLast"

/**
 * The selected items among `all`, and how clicks and keys change them. Changing returns a new selection, or this one
 * when nothing changed, so callers can tell. `itemsOnScreen` is how far PageUp/PageDown move.
 */
export function createSelection<T>({
    all,
    selected,
    itemsOnScreen,
}: {
    all: T[]
    selected: Set<T>
    itemsOnScreen?: number
}) {
    function clone(items: Set<T>) {
        const x = createSelection({ all, selected: items, itemsOnScreen })
        return x
    }

    function has(item: T) {
        return selected.has(item)
    }

    function hasOnly(item: T) {
        return selected.size === 1 && has(item)
    }

    function toggle(item: T) {
        const x = new Set(selected)
        if (has(item)) x.delete(item)
        else x.add(item)
        return clone(x)
    }

    /** Ctrl (Cmd on macOS) toggles the item, Shift selects from the first selected item to it, else it alone. */
    function click(item: T, e: MouseEvent | React.MouseEvent) {
        const ctrl = isWin ? e.ctrlKey : e.metaKey
        const anchor = iterableFirst(selected)
        if (ctrl) return toggle(item)
        if (e.shiftKey && anchor) {
            const index1 = all.indexOf(anchor)
            const index2 = all.indexOf(item)
            const slice = all.slice(Math.min(index1, index2), Math.max(index1, index2) + 1)
            return clone(new Set([anchor, ...slice.filter(t => t !== anchor)]))
        }
        if (hasOnly(item)) return self
        return clone(new Set([item]))
    }

    /** Arrow keys and PageUp/PageDown move the selection; with Shift they extend it. */
    function keyDown(e: KeyboardEvent) {
        const pageSize = itemsOnScreen ?? 1
        const offsets: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: pageSize, PageUp: -pageSize }
        const offset = offsets[e.key]
        if (!offset) return self

        const last = iterableLast(selected)
        if (!last) {
            e.preventDefault()
            return clone(new Set([all[0]!]))
        }
        const sibling = siblingOrEdge(all, last, offset)
        if (!sibling || sibling === last) return self

        e.preventDefault()
        if (e.shiftKey) {
            if (has(sibling)) return self
            return clone(new Set(selected).add(sibling))
        }
        if (hasOnly(sibling)) return self
        return clone(new Set([sibling]))
    }

    const self = { all, selected, itemsOnScreen, has, hasOnly, toggle, click, keyDown }
    return self
}

export type Selection<T> = ReturnType<typeof createSelection<T>>

/** The item `offset` places from `item`, or the first or last one when that is past the end. */
function siblingOrEdge<T>(list: T[], item: T, offset: number) {
    const index = list.indexOf(item) + offset
    if (index < 0) return list[0]
    if (index >= list.length) return list[list.length - 1]
    return list[index]
}
