/** The path to list, `/` when none is given. */
export function normalizePath(path: string | undefined) {
    return path || "/"
}
