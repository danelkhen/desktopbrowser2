import { IVlcStatus, IWsApi, IWsApiCallbacks } from "../../shared/api/types"
import { sleep } from "../lib/sleep"
import { getVlcStatus } from "./getVlcStatus"

export function createWsApi(callbacks: IWsApiCallbacks) {
    let lastStatus: IVlcStatus | null = null
    let monitor = false
    let destroyed = false
    const wsApi: IWsApi = {
        monitorVlcStatus: async enabled => {
            enabled = !!enabled
            if (monitor === enabled) return
            monitor = enabled
            void (async () => {
                while (monitor && !destroyed) {
                    const status = await getVlcStatus()
                    // The status is built the same way each time, so equal statuses give the same JSON.
                    if (JSON.stringify(status) !== JSON.stringify(lastStatus)) {
                        lastStatus = status
                        callbacks.vlcStatusChanged?.(lastStatus)
                    }
                    await sleep(500)
                }
            })()
        },
    }
    return {
        ...wsApi,
        destroy: () => {
            destroyed = true
        },
    }
}
