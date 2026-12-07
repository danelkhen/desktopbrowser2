import { useCallback, useSyncExternalStore } from "react"

/** Whether the CSS media `query` matches now, following it as the window changes. */
export function useMediaQuery(query: string) {
    const subscribe = useCallback(
        (onChange: () => void) => {
            const list = window.matchMedia(query)
            list.addEventListener("change", onChange)
            return () => list.removeEventListener("change", onChange)
        },
        [query]
    )
    const x = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
    return x
}
