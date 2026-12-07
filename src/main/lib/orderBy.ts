/**
 * `items` sorted by each of `keys` in turn, ascending or descending as `orders` says for that key (ascending when it
 * says nothing). Missing values sort after all others when ascending, before them when descending.
 */
export function orderBy<T>(items: T[], keys: (keyof T)[], orders: ("asc" | "desc" | undefined)[] = []) {
    const x = [...items].sort((a, b) => {
        for (const [i, key] of keys.entries()) {
            const c = compareValues(a[key], b[key])
            if (c) return orders[i] === "desc" ? -c : c
        }
        return 0
    })
    return x
}

function compareValues(a: unknown, b: unknown) {
    if (a === b) return 0
    // null and undefined are both "missing" here, so == is meant.
    if (a == null) return 1
    if (b == null) return -1
    if ((a as number) < (b as number)) return -1
    if ((a as number) > (b as number)) return 1
    return 0
}
