import { Icon } from "./Icon"
import { IconProps } from "./types"

export function SortDownIcon({ className }: IconProps) {
    return (
        <Icon viewBox="6 6 12 12" className={className}>
            <path d="m7 10 5 5 5-5z" />
        </Icon>
    )
}
