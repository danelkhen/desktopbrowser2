import url from "url"
import { IVlcStatus } from "../../shared/api/types"
import { VlcPlaylistNode, VlcStatus } from "../../shared/vlc"
import { connectToVlc } from "../lib/vlc"

/** What VLC is playing and whether it's playing it; empty when VLC isn't running. */
export async function getVlcStatus() {
    const vlc = await connectToVlc()
    if (!vlc) {
        const x: IVlcStatus = {}
        return x
    }
    const [status, playlist] = (await vlc.updateAll()) as [VlcStatus | undefined, VlcPlaylistNode | undefined]
    if (!status) {
        const x: IVlcStatus = {}
        return x
    }
    const playlist2 = playlist?.children?.find(t => t.name === "Playlist")?.children
    const current = playlist2?.find(t => t.current)
    const path = current?.uri ? url.fileURLToPath(current.uri) : undefined
    const { state, position } = status

    const x: IVlcStatus = {
        running: true,
        path,
        position,
        playing: state === "playing" || undefined,
        paused: state === "paused" || undefined,
        stopped: state === "stopped" || undefined,
    }
    return x
}
