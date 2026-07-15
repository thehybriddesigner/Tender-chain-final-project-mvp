import { Clock } from "lucide-react"
import { useCountdown } from "../hooks/useCountdown"

interface CountdownBadgeProps {
  deadline: number
  isOpenStatus: boolean
}

export default function CountdownBadge({
  deadline,
  isOpenStatus,
}: CountdownBadgeProps) {
  const { label, urgent } = useCountdown(isOpenStatus ? deadline : null)
  const text = isOpenStatus ? label : "Closed"

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium ${
        urgent && isOpenStatus ? "text-red-600" : "text-ink-600"
      }`}
    >
      <Clock size={13} /> {text}
    </span>
  )
}
