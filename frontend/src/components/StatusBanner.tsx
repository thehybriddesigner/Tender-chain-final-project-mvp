import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"

export default function StatusBanner({ status }: { status: string }) {
  if (!status) return null

  const isError = status.startsWith("Error")
  const isPending = status.includes("approve") || status.includes("Sending") || status.includes("Finding")
  const isSuccess = !isError && !isPending

  const Icon = isError ? AlertCircle : isPending ? Loader2 : CheckCircle2

  return (
    <div
      className={`mb-6 flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
        isError
          ? "border-red-200 bg-red-50 text-red-700"
          : isSuccess
            ? "border-success/30 bg-success/10 text-success-700"
            : "border-info/30 bg-info/10 text-info-700"
      }`}
    >
      <Icon
        size={18}
        className={`mt-0.5 shrink-0 ${isPending ? "animate-spin" : ""}`}
      />
      <span className="whitespace-pre-line break-all">{status}</span>
    </div>
  )
}
