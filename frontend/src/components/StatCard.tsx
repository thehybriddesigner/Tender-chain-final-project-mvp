import type { LucideIcon } from "lucide-react"

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: string | number
  tone?: "primary" | "success" | "info" | "warning"
}

const toneMap = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success-700",
  info: "bg-info/10 text-info-700",
  warning: "bg-warning/15 text-warning-700",
}

export default function StatCard({
  icon: Icon,
  label,
  value,
  tone = "primary",
}: StatCardProps) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${toneMap[tone]}`}>
        <Icon size={20} />
      </div>
      <div>
        <div className="text-xl font-bold text-ink-900">{value}</div>
        <div className="text-xs text-ink-400">{label}</div>
      </div>
    </div>
  )
}
