import { useEffect, useState } from "react"

interface CountdownResult {
  label: string
  isExpired: boolean
  urgent: boolean
}

// Ticks once a second while a deadline is active. Pass `null`/`undefined`
// (e.g. for a finalized tender) and it stays idle — no interval, no re-renders.
export function useCountdown(
  deadlineUnixSeconds: number | null | undefined,
): CountdownResult {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!deadlineUnixSeconds) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [deadlineUnixSeconds])

  if (!deadlineUnixSeconds) {
    return { label: "", isExpired: false, urgent: false }
  }

  const diffMs = deadlineUnixSeconds * 1000 - now

  if (diffMs <= 0) {
    return { label: "Closed", isExpired: true, urgent: false }
  }

  const totalSeconds = Math.floor(diffMs / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  let label: string
  if (days > 0) label = `${days}d ${hours}h left`
  else if (hours > 0) label = `${hours}h ${minutes}m left`
  else if (minutes > 0) label = `${minutes}m ${seconds}s left`
  else label = `${seconds}s left`

  return { label, isExpired: false, urgent: totalSeconds < 3600 }
}
