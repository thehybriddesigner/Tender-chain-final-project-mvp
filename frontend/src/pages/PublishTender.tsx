import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Building,
  ShieldCheck,
  ExternalLink,
  Loader
} from "lucide-react"
import { useTenderProgram } from "../context/TenderProgramContext"
import StepProgress from "../components/StepProgress"

const STEPS = ["Overview", "Scoring Weight", "Deadline & Publish"]
const CATEGORIES = [
  "Construction",
  "IT & Software",
  "Consulting",
  "Logistics",
  "Other",
]

const DEADLINE_OPTIONS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10,                 // Minutes
  15, 30, 45, 60, 120, 180, 360, 720,            // Hours up to 12h
  1440, 2880, 4320, 7200, 10080, 20160, 43200,   // Days up to 30d
  86400, 129600, 259200, 525600, 1051200, 2628000// Months & Years up to 5y
]

export default function PublishTender() {
  const navigate = useNavigate()
  const { handleCreateTender, status, setStatus } = useTenderProgram()

  const [step, setStep] = useState(0)
  const [publishing, setPublishing] = useState(false)
  const [txSignature, setTxSignature] = useState<string | null>(null)
  const [createdTenderId, setCreatedTenderId] = useState<number | null>(null)
  const [showPopup, setShowPopup] = useState(false)

  // ---- Required variables (sent to smart contract createTender) ----
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priceWeight, setPriceWeight] = useState(60)
  const [timelineWeight, setTimelineWeight] = useState(40)
  const [minutesUntilDeadline, setMinutesUntilDeadline] = useState(10)

  // ---- Cosmetic local variables (not sent on-chain) ----
  const [category, setCategory] = useState(CATEGORIES[0])
  const [department, setDepartment] = useState("")
  const [minRating, setMinRating] = useState(3)
  const [requiredCerts, setRequiredCerts] = useState("")

  useEffect(() => {
    setStatus("")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const canAdvanceStep0 = title.trim().length > 0 && description.trim().length > 0
  const canAdvanceStep1 = priceWeight + timelineWeight === 100

  async function onSubmit() {
    setPublishing(true)
    const result = await handleCreateTender({
      title,
      description,
      priceWeight,
      timelineWeight,
      minutesUntilDeadline,
    })
    setPublishing(false)

    if (result.success && result.signature && result.tenderId) {
      setTxSignature(result.signature)
      setCreatedTenderId(result.tenderId)
      setShowPopup(true)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12 animate-fade-in-up">
      {/* Breadcrumb / Back button */}
      <div>
        <Link to="/authority" className="text-xs font-bold text-primary flex items-center gap-1 hover:underline">
          <ArrowLeft size={13} /> Back to Authority Dashboard
        </Link>
      </div>

      <div className="card bg-white border border-line p-6 sm:p-8 shadow-soft relative">
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
            <Building size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink-900">Publish On-Chain Tender</h1>
            <p className="text-xs text-ink-600">Establish anti-tampering terms and formulas permanently on the ledger.</p>
          </div>
        </div>

        <div className="my-6">
          <StepProgress steps={STEPS} current={step} />
        </div>

        {/* Step 0: Overview */}
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="field-label">Tender Title</label>
              <input
                className="input-field"
                placeholder="E.g., High-Speed Rail Track Maintenance"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="field-label">Category (Local Context)</label>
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
                <label className="field-label">Issuing Department (Local)</label>
                <input
                  className="input-field"
                  placeholder="E.g., Ministry of Transport"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="field-label">Scope & Requirements Description</label>
              <textarea
                className="input-field min-h-[120px] resize-y"
                placeholder="Scope of work, key deliverables, and any critical qualifications..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 1: Scoring Weights */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="rounded-xl bg-primary/5 border border-primary/10 p-4">
              <p className="text-xs text-primary-700 leading-relaxed font-semibold">
                Define the locked scoring weights. The sum of Price and Timeline weights must equal exactly 100%. These parameters are final and cannot be manipulated after bidding commences.
              </p>
            </div>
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
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="field-label">Min Rating (Local)</label>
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
                <label className="field-label">Required Certs (Local)</label>
                <input
                  className="input-field"
                  placeholder="E.g., ISO9001, ISO14001"
                  value={requiredCerts}
                  onChange={(e) => setRequiredCerts(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Deadline & Review */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-end mb-2">
                <label className="field-label mb-0">Bidding Deadline</label>
                <span className="text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded-lg">
                  {minutesUntilDeadline < 60 
                    ? `${minutesUntilDeadline} Minutes` 
                    : minutesUntilDeadline < 1440 
                      ? `${(minutesUntilDeadline / 60).toFixed(1)} Hours`
                      : minutesUntilDeadline < 525600
                        ? `${(minutesUntilDeadline / 1440).toFixed(1)} Days`
                        : `${(minutesUntilDeadline / 525600).toFixed(1)} Years`}
                </span>
              </div>
              
              <div className="pt-4 pb-2 px-2">
                <input
                  type="range"
                  min={0}
                  max={DEADLINE_OPTIONS.length - 1}
                  step={1}
                  className="w-full h-2 bg-line rounded-lg appearance-none cursor-pointer accent-primary"
                  value={DEADLINE_OPTIONS.indexOf(minutesUntilDeadline) !== -1 ? DEADLINE_OPTIONS.indexOf(minutesUntilDeadline) : 9}
                  onChange={(e) => setMinutesUntilDeadline(DEADLINE_OPTIONS[Number(e.target.value)])}
                />
              </div>
              <div className="flex justify-between text-[10px] text-ink-400 font-semibold px-2">
                <span>1 Min</span>
                <span>Days</span>
                <span>Years</span>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-surface p-4 space-y-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-primary">On-Chain Locked Data</div>
                <dl className="mt-2 space-y-2 text-xs text-ink-900">
                  <div className="flex justify-between">
                    <dt className="text-ink-600 font-semibold">Tender Title</dt>
                    <dd className="font-bold">{title}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-600 font-semibold">Weights (Price / Timeline)</dt>
                    <dd className="font-bold text-primary">{priceWeight}% / {timelineWeight}%</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-600 font-semibold">Bidding Duration</dt>
                    <dd className="font-bold">{minutesUntilDeadline} minutes</dd>
                  </div>
                </dl>
              </div>

              {(department || requiredCerts) && (
                <div className="border-t border-line pt-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-ink-400">Local Descriptive Metadata</div>
                  <dl className="mt-2 space-y-1.5 text-xs text-ink-600">
                    <div className="flex justify-between">
                      <dt>Category</dt>
                      <dd>{category}</dd>
                    </div>
                    {department && (
                      <div className="flex justify-between">
                        <dt>Department</dt>
                        <dd>{department}</dd>
                      </div>
                    )}
                    {requiredCerts && (
                      <div className="flex justify-between">
                        <dt>Certifications</dt>
                        <dd>{requiredCerts}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}
            </div>

            {status && (
              <div className="text-xs text-ink-600 bg-surface border border-line p-3 rounded-xl flex items-center gap-2">
                <Loader size={14} className="animate-spin text-primary" />
                <span>{status}</span>
              </div>
            )}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
          <button
            className="btn-secondary py-2 px-5 h-11"
            disabled={step === 0 || publishing}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft size={15} /> Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              className="btn-primary py-2 px-5 h-11"
              disabled={step === 0 ? !canAdvanceStep0 : !canAdvanceStep1}
              onClick={() => setStep((s) => s + 1)}
            >
              Next <ArrowRight size={15} />
            </button>
          ) : (
            <button
              className="btn-primary py-2 px-6 h-11 shadow-lg shadow-primary/25"
              disabled={publishing || !title.trim()}
              onClick={onSubmit}
            >
              {publishing ? "Processing Wallet..." : "Sign & Publish"}
            </button>
          )}
        </div>
      </div>

      {/* Success Popup Modal */}
      {showPopup && txSignature && createdTenderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 backdrop-blur-sm p-4 animate-fade-in-up">
          <div className="card max-w-md w-full bg-white border border-line p-6 shadow-2xl rounded-2xl text-center space-y-6 animate-pulse-glow">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success-700">
              <ShieldCheck size={32} />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-ink-900">Tender Published on Solana!</h2>
              <p className="text-xs text-ink-600">
                The scoring split formula has been permanently locked on-chain and registered to the public procurement index.
              </p>
            </div>

            {/* Signed Transaction Details */}
            <div className="bg-surface rounded-xl p-3.5 border border-line text-left space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-ink-400 font-semibold uppercase">Tender Account ID</span>
                <span className="font-mono font-bold text-ink-900">#{createdTenderId}</span>
              </div>
              <div className="flex flex-col gap-1 text-xs">
                <span className="text-ink-400 font-semibold uppercase">Signed Signature</span>
                <a
                  href={`https://explorer.solana.com/tx/${txSignature}?cluster=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[10px] text-primary flex items-center gap-1 hover:underline break-all"
                >
                  {txSignature.slice(0, 32)}...
                  <ExternalLink size={12} className="shrink-0" />
                </a>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setShowPopup(false)
                  setStatus("")
                  navigate(`/explore/${createdTenderId.toString()}`)
                }}
                className="btn-primary w-full py-3 text-sm font-semibold rounded-xl flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={16} /> Go to Tender Details Page
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
