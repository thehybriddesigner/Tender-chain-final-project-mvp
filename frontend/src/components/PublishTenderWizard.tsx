import { useState } from "react"
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react"
import StepProgress from "./StepProgress"

interface PublishTenderWizardProps {
  onPublish: (params: {
    title: string
    description: string
    priceWeight: number
    timelineWeight: number
    minutesUntilDeadline: number
  }) => Promise<boolean>
}

const STEPS = ["Overview", "Scoring", "Review & publish"]
const CATEGORIES = [
  "Construction",
  "IT & Software",
  "Consulting",
  "Logistics",
  "Other",
]

export default function PublishTenderWizard({
  onPublish,
}: PublishTenderWizardProps) {
  const [step, setStep] = useState(0)
  const [publishing, setPublishing] = useState(false)

  // ---- Required — these are the only values sent to createTender ----
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priceWeight, setPriceWeight] = useState(60)
  const [timelineWeight, setTimelineWeight] = useState(40)
  const [minutesUntilDeadline, setMinutesUntilDeadline] = useState(10)

  // ---- Cosmetic context only — never sent on-chain ----
  const [category, setCategory] = useState(CATEGORIES[0])
  const [department, setDepartment] = useState("")
  const [minRating, setMinRating] = useState(3)
  const [requiredCerts, setRequiredCerts] = useState("")
  const [internalNotes, setInternalNotes] = useState("")

  function resetAll() {
    setStep(0)
    setTitle("")
    setDescription("")
    setPriceWeight(60)
    setTimelineWeight(40)
    setMinutesUntilDeadline(10)
    setCategory(CATEGORIES[0])
    setDepartment("")
    setMinRating(3)
    setRequiredCerts("")
    setInternalNotes("")
  }

  async function onSubmit() {
    setPublishing(true)
    const ok = await onPublish({
      title,
      description,
      priceWeight,
      timelineWeight,
      minutesUntilDeadline,
    })
    setPublishing(false)
    if (ok) resetAll()
  }

  const canAdvanceStep0 =
    title.trim().length > 0 && description.trim().length > 0
  const canAdvanceStep1 = priceWeight + timelineWeight === 100

  return (
    <div className="card">
      <h2 className="text-sm font-semibold text-ink-900">
        Publish a new tender
      </h2>

      <div className="mt-5">
        <StepProgress steps={STEPS} current={step} />
      </div>

      {step === 0 && (
        <div className="space-y-4">
          <div>
            <label className="field-label">Title</label>
            <input
              className="input-field"
              placeholder="Enter Tender Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">Category </label>
              <select
                className="input-field"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Department </label>
              <input
                className="input-field"
                placeholder="E.g: Department of x"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="field-label">Description</label>
            <textarea
              className="input-field min-h-[88px] resize-y"
              placeholder="Scope, deliverables, and any eligibility requirements"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">Price weight (%)</label>
              <input
                type="number"
                className="input-field"
                value={priceWeight}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  setPriceWeight(v)
                  setTimelineWeight(100 - v)
                }}
              />
            </div>
            <div>
              <label className="field-label">Timeline weight (%)</label>
              <input
                type="number"
                className="input-field"
                value={timelineWeight}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  setTimelineWeight(v)
                  setPriceWeight(100 - v)
                }}
              />
            </div>
          </div>
          <div>
            <label className="field-label">Minimum bidder rating </label>
            <input
              type="number"
              min={1}
              max={5}
              className="input-field"
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="field-label">Required certifications </label>
            <input
              className="input-field"
              placeholder="ISO9001, ISO14001"
              value={requiredCerts}
              onChange={(e) => setRequiredCerts(e.target.value)}
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="field-label">Deadline in minutes.</label>
            <input
              type="number"
              className="input-field"
              value={minutesUntilDeadline}
              onChange={(e) => setMinutesUntilDeadline(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="field-label">Internal notes </label>
            <textarea
              className="input-field min-h-[64px] resize-y"
              placeholder="Anything internal about tender"
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
            />
          </div>

          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-ink-400">
              Goes on-chain
            </div>
            <dl className="mt-2 space-y-1 text-sm text-ink-900">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-600">Title</dt>
                <dd className="font-medium">{title || "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-600">Price / Timeline weight</dt>
                <dd className="font-medium">
                  {priceWeight}% / {timelineWeight}%
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-600">Deadline</dt>
                <dd className="font-medium">in {minutesUntilDeadline}m</dd>
              </div>
            </dl>

            {(department || requiredCerts || internalNotes) && (
              <>
                <div className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
                  Kept local only
                </div>
                <dl className="mt-2 space-y-1 text-sm text-ink-600">
                  <div className="flex justify-between gap-4">
                    <dt>Category</dt>
                    <dd>{category}</dd>
                  </div>
                  {department && (
                    <div className="flex justify-between gap-4">
                      <dt>Department</dt>
                      <dd>{department}</dd>
                    </div>
                  )}
                  {requiredCerts && (
                    <div className="flex justify-between gap-4">
                      <dt>Required certs</dt>
                      <dd>{requiredCerts}</dd>
                    </div>
                  )}
                </dl>
              </>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          className="btn-secondary"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          <ArrowLeft size={15} /> Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            className="btn-primary"
            disabled={step === 0 ? !canAdvanceStep0 : !canAdvanceStep1}
            onClick={() => setStep((s) => s + 1)}
          >
            Next <ArrowRight size={15} />
          </button>
        ) : (
          <button
            className="btn-primary"
            disabled={publishing || !title}
            onClick={onSubmit}
          >
            {publishing ? (
              "Publishing..."
            ) : (
              <>
                <CheckCircle2 size={16} /> Publish tender
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
