import { useState } from "react"
import { ArrowLeft, ArrowRight, Send } from "lucide-react"
import StepProgress from "./StepProgress"

interface BidWizardProps {
  onSubmit: (params: {
    bidPrice: string
    bidTimeline: string
    bidCert: string
  }) => Promise<boolean>
}

const STEPS = ["Bidder profile", "Bid details", "Certify & review"]

export default function BidWizard({ onSubmit }: BidWizardProps) {
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  // ---- Cosmetic context only — never sent with the bid ----
  const [companyName, setCompanyName] = useState("")
  const [contactEmail, setContactEmail] = useState("")
  const [yearsExperience, setYearsExperience] = useState("")
  const [notes, setNotes] = useState("")

  // ---- Required — these are the only values sent to submitBid ----
  const [bidPrice, setBidPrice] = useState("")
  const [bidTimeline, setBidTimeline] = useState("")
  const [bidCert, setBidCert] = useState("")

  function resetAll() {
    setStep(0)
    setCompanyName("")
    setContactEmail("")
    setYearsExperience("")
    setNotes("")
    setBidPrice("")
    setBidTimeline("")
    setBidCert("")
  }

  async function handleSubmit() {
    setSubmitting(true)
    const ok = await onSubmit({ bidPrice, bidTimeline, bidCert })
    setSubmitting(false)
    if (ok) resetAll()
  }

  const canAdvanceStep1 =
    bidPrice.trim().length > 0 && bidTimeline.trim().length > 0

  return (
    <div>
      <StepProgress steps={STEPS} current={step} />

      {step === 0 && (
        <div className="space-y-4">
          <p className="text-xs text-ink-400">
            These help you keep track of your own bids — none of it is sent
            on-chain.
          </p>
          <div>
            <label className="field-label">Company / contractor name </label>
            <input
              className="input-field"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">Contact email </label>
            <input
              className="input-field"
              placeholder="ops@example.com"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">Years of experience </label>
            <input
              type="number"
              className="input-field"
              value={yearsExperience}
              onChange={(e) => setYearsExperience(e.target.value)}
            />
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="field-label">Price</label>
            <input
              className="input-field"
              placeholder="e.g. 45000"
              value={bidPrice}
              onChange={(e) => setBidPrice(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">Timeline (days)</label>
            <input
              className="input-field"
              placeholder="e.g. 30"
              value={bidTimeline}
              onChange={(e) => setBidTimeline(e.target.value)}
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="field-label">Quality certification</label>
            <input
              className="input-field"
              placeholder="e.g. ISO9001"
              value={bidCert}
              onChange={(e) => setBidCert(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">
              Additional notes{" "}
              <span className="text-ink-400 normal-case">
                (not stored on-chain)
              </span>
            </label>
            <textarea
              className="input-field min-h-[64px] resize-y"
              placeholder="Anything you'd like the authority to know"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-ink-400">
              Goes on-chain
            </div>
            <dl className="mt-2 space-y-1 text-sm text-ink-900">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-600">Price</dt>
                <dd className="font-medium">{bidPrice || "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-600">Timeline</dt>
                <dd className="font-medium">
                  {bidTimeline ? `${bidTimeline} days` : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-600">Quality cert</dt>
                <dd className="font-medium">{bidCert || "—"}</dd>
              </div>
            </dl>

            {(companyName || contactEmail || yearsExperience) && (
              <>
                <div className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
                  Kept local only
                </div>
                <dl className="mt-2 space-y-1 text-sm text-ink-600">
                  {companyName && (
                    <div className="flex justify-between gap-4">
                      <dt>Company</dt>
                      <dd>{companyName}</dd>
                    </div>
                  )}
                  {contactEmail && (
                    <div className="flex justify-between gap-4">
                      <dt>Contact</dt>
                      <dd>{contactEmail}</dd>
                    </div>
                  )}
                  {yearsExperience && (
                    <div className="flex justify-between gap-4">
                      <dt>Experience</dt>
                      <dd>{yearsExperience} yrs</dd>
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
            disabled={step === 1 && !canAdvanceStep1}
            onClick={() => setStep((s) => s + 1)}
          >
            Next <ArrowRight size={15} />
          </button>
        ) : (
          <button
            className="btn-primary"
            disabled={submitting || !bidPrice || !bidTimeline}
            onClick={handleSubmit}
          >
            {submitting ? (
              "Submitting..."
            ) : (
              <>
                <Send size={15} /> Submit bid
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
