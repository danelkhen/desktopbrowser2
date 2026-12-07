import { ReactNode } from "react"
import { cx } from "../lib/cx"

/** Toolbar items drawn as one pill, each separated from the next by its border. */
export function ToolbarGroup({ children }: { children: ReactNode }) {
    return (
        <div
            className={cx(
                "flex",
                "*:-ml-px *:first:ml-0 *:first:rounded-l-full *:first:pl-5 *:last:rounded-r-full *:last:pr-5"
            )}
        >
            {children}
        </div>
    )
}
