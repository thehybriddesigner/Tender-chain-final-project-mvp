import { Check } from "lucide-react"

interface StepProgressProps {
  steps: string[]
  current: number
}

export default function StepProgress({ steps, current }: StepProgressProps) {
  return (
    <div className="mb-6 flex items-center">
      {steps.map((label, i) => (
        <div key={label} className="flex flex-1 items-center last:flex-none">
          <div className="flex items-center gap-2">
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                i < current
                  ? "bg-success text-white"
                  : i === current
                    ? "bg-primary text-white"
                    : "bg-ink-900/10 text-ink-400"
              }`}
            >
              {i < current ? <Check size={14} /> : i + 1}
            </div>
            <span
              className={`hidden text-xs font-medium sm:block ${
                i === current ? "text-ink-900" : "text-ink-400"
              }`}
            >
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={`mx-3 h-px flex-1 ${
                i < current ? "bg-success" : "bg-line"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  )
}
