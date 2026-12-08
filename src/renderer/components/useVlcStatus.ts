import { useSyncExternalStore } from "react"
import { IVlcStatus } from "../../shared/api/types"
import { wsApi, wsClient } from "../services/api"

interface State {
    vlcStatus: IVlcStatus
}
const store = {
    state: { vlcStatus: {} as IVlcStatus } as State,
    subscribe: (cb: () => void) => {
        store.listeners = [...store.listeners, cb]
        void wsApi.monitorVlcStatus(!!store.listeners.length)
        return () => {
            store.listeners = store.listeners.filter(t => t !== cb)
            void wsApi.monitorVlcStatus(!!store.listeners.length)
        }
    },
    getSnapshot: () => {
        return store.state
    },
    listeners: [] as (() => void)[],
    set(x: State) {
        this.state = x
        this.listeners.forEach(t => t())
    },
}
wsClient.on("vlcStatusChanged", e => {
    store.set({ ...store.state, vlcStatus: e })
})

export function useVlcStatus() {
    const { vlcStatus } = useSyncExternalStore(store.subscribe, store.getSnapshot)
    return vlcStatus
}
