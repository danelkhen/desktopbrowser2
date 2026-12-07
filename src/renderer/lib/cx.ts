/**
 * The class names among `parts` joined with spaces, leaving out the falsy ones, so conditional classes need no string
 * building: `cx("rounded-md p-1.5", selected && "bg-selection", className)`.
 */
export function cx(...parts: (string | false | null | undefined)[]) {
    const x = parts.filter(Boolean).join(" ")
    return x
}
