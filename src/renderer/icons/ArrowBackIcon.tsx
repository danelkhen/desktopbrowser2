import { Icon } from "./Icon"
import { IconProps } from "./types"

export function ArrowBackIcon({ className }: IconProps) {
    return (
        <Icon className={className}>
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z" />
        </Icon>
    )
}
