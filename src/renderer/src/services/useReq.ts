import { useMemo } from "react"
import { useLocation } from "react-router"
import { parseRequest } from "../components/parseRequest"

export function useReq() {
    const { pathname, search } = useLocation()
    const req = useMemo(() => parseRequest(pathname, search), [pathname, search])
    return req
}
