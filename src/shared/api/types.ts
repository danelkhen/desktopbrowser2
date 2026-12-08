export interface PathRequest {
    path: string
}

export interface ExecuteRequest {
    path: string
    /** Plays media files in VLC, and adds subtitle files to what it's playing, instead of opening them. */
    vlc?: boolean
}

/** The file last selected in a folder, by the folder's name. */
export interface FolderSelection {
    folder: string
    file: string
}

export interface FolderRequest {
    /** A folder's name. */
    folder: string
}

export interface IVlcStatus {
    path?: string
    paused?: boolean
    playing?: boolean
    stopped?: boolean
    position?: number
    running?: boolean
}
