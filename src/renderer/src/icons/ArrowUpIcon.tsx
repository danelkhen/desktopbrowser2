import { Icon } from "./Icon"
import { IconProps } from "./types"

export function ArrowUpIcon({ className }: IconProps) {
    return (
        <Icon className={className}>
            <path d="m4 12 1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8z" />
        </Icon>
    )
}
