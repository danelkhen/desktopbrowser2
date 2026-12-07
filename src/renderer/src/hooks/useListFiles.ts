import { useCallback, useEffect, useState } from "react"
import { IListFilesRes } from "../../../shared/IListFilesRes"
import { toListFilesReq } from "../components/parseRequest"
import { IFileBrowserQuery } from "../lib/queryToReq"
import { api } from "../services/api"

const emptyRes: IListFilesRes = { files: [] }

/** Lists the files for the request in the URL, again whenever it changes; the previous answer stays until the new one arrives. */
export function useListFiles(req: IFileBrowserQuery) {
    const [res, setRes] = useState(emptyRes)
    const [version, setVersion] = useState(0)

    useEffect(() => {
        let stale = false
        async function load() {
            const x = await api.listFiles(toListFilesReq(req))
            if (stale) return
            setRes(x)
        }
        void load()
        return () => {
            stale = true
        }
    }, [req, version])

    const reload = useCallback(() => setVersion(t => t + 1), [])
    return { res, reload }
}
