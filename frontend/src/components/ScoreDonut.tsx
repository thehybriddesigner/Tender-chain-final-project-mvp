interface ScoreDonutProps {
  priceWeight: number
  timelineWeight: number
  size?: number
}

export default function ScoreDonut({
  priceWeight,
  timelineWeight,
  size = 56,
}: ScoreDonutProps) {
  const radius = 16
  const circumference = 2 * Math.PI * radius
  const total = priceWeight + timelineWeight || 1
  const priceLength = (priceWeight / total) * circumference

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Price weight ${priceWeight}%, timeline weight ${timelineWeight}%`}
    >
      <svg viewBox="0 0 40 40" width={size} height={size}>
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke="#E7EAF0"
          strokeWidth="6"
        />
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke="#12D98A"
          strokeWidth="6"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeLinecap="round"
          transform="rotate(-90 20 20)"
        />
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke="#6D3EF5"
          strokeWidth="6"
          strokeDasharray={`${priceLength} ${circumference}`}
          strokeLinecap="round"
          transform="rotate(-90 20 20)"
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-bold text-ink-900">
        {priceWeight}%
      </div>
    </div>
  )
}
