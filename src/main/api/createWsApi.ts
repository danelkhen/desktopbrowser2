import { IVlcStatus } from "../../shared/api/types"
import { sleep } from "../lib/sleep"
import { getVlcStatus } from "./getVlcStatus"
import { WsConnection, WsEmit, WsHandlers } from "./types"

/** The WebSocket API of one page's connection, sending the page its events through `emit`. */
export function createWsApi(emit: WsEmit) {
    let lastStatus: IVlcStatus | null = null
    // Counts the monitoring runs, so a run stopped (or replaced by a newer one) ends at its next check.
    let monitorRun = 0
    let monitoring = false

    async function monitorVlcStatus(run: number) {
        while (run === monitorRun) {
            const status = await getVlcStatus()
            // The status is built the same way each time, so equal statuses give the same JSON.
            if (run === monitorRun && JSON.stringify(status) !== JSON.stringify(lastStatus)) {
                lastStatus = status
                emit("vlcStatusChanged", status)
            }
            await sleep(500)
        }
    }

    const handlers: WsHandlers = {
        monitorVlcStatus: async enabled => {
            if (monitoring === enabled) return
            monitoring = enabled
            monitorRun++
            if (enabled) void monitorVlcStatus(monitorRun)
        },
    }
    const x: WsConnection = {
        handlers,
        close: () => {
            monitorRun++
        },
    }
    return x
}
