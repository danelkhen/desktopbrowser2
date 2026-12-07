import child_process from "child_process"
import { logger } from "./logger"
import { VLC } from "node-vlc-http"
import { pathToFileURL } from "url"
import { sleep } from "./sleep"

const exe =
    process.platform === "win32"
        ? "C:\\Program Files\\VideoLAN\\VLC\\vlc.exe"
        : "/Applications/VLC.app/Contents/MacOS/VLC"
const pwd = "desktopbrowser2"
const port = 9090
const host = "127.0.0.1"
const user = ""

export function connectToVlc() {
    return new Promise<VLC | null>(resolve => {
        const vlc = new VLC({ host, port, username: user, password: pwd, autoUpdate: false, maxTries: 1 })
        const handler1 = () => {
            vlc.off("error", handler1)
            vlc.off("connect", handler2)
            resolve(null)
        }
        const handler2 = () => {
            vlc.off("error", handler1)
            vlc.off("connect", handler2)
            resolve(vlc)
        }
        vlc.on("error", handler1)
        vlc.on("connect", handler2)
    })
}

export async function connectOrOpenVlc() {
    let vlc = await connectToVlc()
    if (vlc) return vlc
    await sleep(100)
    vlc = await connectToVlc()
    if (vlc) return vlc
    await openVlc()
    vlc = await connectToVlc()
    if (vlc) return vlc
    await sleep(500)
    vlc = await connectToVlc()
    if (vlc) return vlc
    await sleep(1000)
    vlc = await connectToVlc()
    if (vlc) return vlc
    await sleep(1000)
    vlc = await connectToVlc()
    if (!vlc) {
        throw new Error("Cannot connect or open vlc")
    }
    return vlc
}

export async function openVlc() {
    const cmd = `"${exe}" --extraintf http --http-host ${host} --http-port ${port} --http-password ${pwd}`
    const { pid, exitCode } = await child_process.spawn(cmd, { detached: true, shell: true })
    logger.info(`Opened VLC (pid ${pid}, exit code ${exitCode}): ${cmd}`)
}

export async function vlcAddSubtitles(file: string) {
    const mrl = pathToFileURL(file).toString()
    const vlc = await connectOrOpenVlc()
    await vlc.addSubtitle(mrl)
}
export async function vlcPlay(file: string) {
    const mrl = pathToFileURL(file).toString()
    const vlc = await connectOrOpenVlc()
    await vlc.addToQueueAndPlay(mrl)
}
