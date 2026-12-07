export interface IWsReq {
    type: "req"
    id?: string
    name: string
    arg: unknown
    oneWay?: boolean
}

export interface IWsRes<T = unknown> {
    type: "res"
    id?: string
    value?: T
    error?: unknown
}
export type IWsMessage = IWsReq | IWsRes
export interface IWsService {
    destroy(): unknown
}

export interface IWsClientSocket {
    invoke(name: string, handler: (arg: unknown) => unknown): void
    callback(name: string, arg?: unknown): void
    destroy?: () => unknown
}
