import { format } from "date-fns"
import { useEffect, useState } from "react"

const refreshMs = 5000

/** The time and date, updated every few seconds. */
export function Clock() {
    const [time, setTime] = useState(formatNow)
    useEffect(() => {
        const timer = setInterval(() => setTime(formatNow()), refreshMs)
        return () => clearInterval(timer)
    }, [])
    return <span className="flex text-base whitespace-nowrap text-muted">{time}</span>
}

function formatNow() {
    const x = format(new Date(), "HH:mm EEE, MMM d")
    return x
}
