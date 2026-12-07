import { IVlcStatus } from "../../../shared/Api"
import { IFile } from "../../../shared/IFile"
import { isAudioFile, isVideoFile } from "../../../shared/isMediaFile"
import { AudioIcon } from "../icons/AudioIcon"
import { FolderOpenIcon } from "../icons/FolderOpenIcon"
import { LinkIcon } from "../icons/LinkIcon"
import { NoteIcon } from "../icons/NoteIcon"
import { PauseCircleIcon } from "../icons/PauseCircleIcon"
import { PlayCircleIcon } from "../icons/PlayCircleIcon"
import { VideoIcon } from "../icons/VideoIcon"

const small = "size-[1.25em]"

/** The icon for a file in the list: its kind, or whether VLC is playing it. */
export function FileIcon({ file, vlcStatus }: { file: IFile; vlcStatus: IVlcStatus }) {
    if (file.isFolder) return <FolderOpenIcon className={small} />
    if (file.isLink) return <LinkIcon />
    if (vlcStatus.path === file.path) {
        if (vlcStatus.playing) return <PauseCircleIcon />
        return <PlayCircleIcon />
    }
    if (isVideoFile(file.name)) return <VideoIcon />
    if (isAudioFile(file.name)) return <AudioIcon />
    return <NoteIcon className={small} />
}
