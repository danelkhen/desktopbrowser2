import { useSyncExternalStore } from "react"
import { IVlcStatus } from "../../shared/api/types"
import { wsApi } from "../services/wsApi"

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
wsApi.on("vlcStatusChanged", t => store.set({ ...store.state, vlcStatus: t }))

export function useVlcStatus() {
    const { vlcStatus } = useSyncExternalStore(store.subscribe, store.getSnapshot)
    return vlcStatus
}
