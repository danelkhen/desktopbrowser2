import { format, isSameDay, isSameYear } from "date-fns"

/** A file's modified time, as short as it can be: the time if today, the day if this year, else the date. */
export function formatFriendlyDate(value: string | null) {
    if (!value) return ""
    const date = new Date(value)
    const now = new Date()
    if (isSameDay(date, now)) return format(date, "HH:mm")
    if (isSameYear(date, now)) return format(date, "MMM d")
    return format(date, "yyyy-MM-dd")
}
