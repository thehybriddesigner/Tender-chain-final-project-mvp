import { useState, useMemo, useEffect } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import {
  ArrowLeft,
  Gavel,
  Calendar,
  ExternalLink,
  CheckCircle2,
  FileCheck
} from "lucide-react"
import { useTenderProgram, isOpen } from "../context/TenderProgramContext"
import StatusBanner from "../components/StatusBanner"
import BidWizard from "../components/BidWizard"
import CountdownBadge from "../components/CountdownBadge"

export default function BidSubmit() {
  const { tenderId } = useParams()
  const navigate = useNavigate()
  const { tenders, handleSubmitBid, status, setStatus, publicKey } = useTenderProgram()

  const [txSignature, setTxSignature] = useState<string | null>(null)
  const [showPopup, setShowPopup] = useState(false)

  // Find the tender by its ID
  const tender = useMemo(() => {
    if (!tenders || !tenderId) return null
    return tenders.find((t) => t.account.tenderId.toString() === tenderId)
  }, [tenders, tenderId])

  useEffect(() => {
    setStatus("")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!tender) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-4 animate-fade-in-up">
        <div className="card p-8 bg-white border border-line">
          <p className="text-sm font-semibold text-ink-600">Loading tender specifications...</p>
          <div className="mt-4 flex justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        </div>
      </div>
    )
  }

  const isTenderActive = isOpen(tender)

  // Check if the connected wallet is the authority who issued this tender
  const isAuthority =
    publicKey && tender.account.authority &&
    publicKey.toBase58() === tender.account.authority.toBase58()

  async function onSubmitBid({
    bidPrice,
    bidTimeline,
    bidCert,
  }: {
    bidPrice: string
    bidTimeline: string
    bidCert: string
  }): Promise<boolean> {
    const result = await handleSubmitBid({
      bidPrice,
      bidTimeline,
      bidCert,
      tenderPubKey: tender.publicKey,
      tenderIdNumber: tender.account.tenderId.toNumber(),
    })

    if (result.success && result.signature) {
      setTxSignature(result.signature)
      setShowPopup(true)
      return true
    }
    return false
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12 animate-fade-in-up">
      {/* Back button */}
      <div>
        <Link to="/bid" className="text-xs font-bold text-primary flex items-center gap-1 hover:underline">
          <ArrowLeft size={13} /> Back to Bid Directory
        </Link>
      </div>

      <StatusBanner status={status} />

      <div className="grid gap-6">
        
        {/* Tender Specs Panel */}
        <div className="card bg-white border border-line p-6 shadow-soft space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <span className={isTenderActive ? "badge-open text-[10px]" : "badge-closed text-[10px]"}>
              {isTenderActive ? "Accepting Bids" : "Closed / Finalized"}
            </span>
            <span className="text-[11px] text-ink-400 font-mono">Tender ID: {tender.account.tenderId.toString()}</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold text-ink-900 leading-tight">
              {tender.account.title}
            </h1>
            <p className="text-xs text-ink-600 leading-relaxed">
              {tender.account.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-xl border border-line bg-surface p-4 text-xs">
            <div className="space-y-1">
              <span className="text-ink-400 uppercase font-semibold">Price Weight</span>
              <p className="font-bold text-sm text-primary">{tender.account.priceWeight}%</p>
            </div>
            <div className="space-y-1">
              <span className="text-ink-400 uppercase font-semibold">Timeline Weight</span>
              <p className="font-bold text-sm text-success-700">{tender.account.timelineWeight}%</p>
            </div>
            <div className="col-span-2 border-t border-line pt-3 flex justify-between items-center mt-1">
              <span className="text-ink-400 uppercase font-semibold flex items-center gap-1"><Calendar size={13} /> Deadline Date</span>
              <span className="font-semibold text-ink-900">
                {new Date(tender.account.deadline.toNumber() * 1000).toLocaleString()}
              </span>
            </div>
          </div>

          {isTenderActive && (
            <div className="pt-2">
              <CountdownBadge
                deadline={tender.account.deadline.toNumber()}
                isOpenStatus={isTenderActive}
              />
            </div>
          )}
        </div>

        {/* Wizard Form Panel */}
        <div className="card bg-white border border-line p-6 sm:p-8 shadow-soft">
          <h2 className="text-sm font-bold text-ink-900 border-b border-line pb-3 mb-5 flex items-center gap-2">
            <Gavel size={16} className="text-primary" /> Create Bid Proposal
          </h2>

          {isAuthority ? (
            <div className="text-center py-6 space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-warning/10 text-warning-700">
                <Gavel size={28} />
              </div>
              <p className="text-sm font-semibold text-ink-900">You Are the Issuing Authority</p>
              <p className="text-xs text-ink-600">
                As the authority who published this tender, you cannot submit a bid proposal.
                You may view submitted bids or finalize when the deadline passes.
              </p>
              <Link to={`/explore/${tenderId}`} className="btn-primary py-2 px-4 text-xs font-semibold inline-flex items-center gap-2">
                <FileCheck size={14} /> View Tender Details
              </Link>
            </div>
          ) : isTenderActive ? (
            <BidWizard onSubmit={onSubmitBid} />
          ) : (
            <div className="text-center py-6 space-y-3">
              <p className="text-sm font-medium text-ink-600">Bidding has officially closed for this tender.</p>
              <Link to={`/explore/${tenderId}`} className="btn-secondary py-2 px-4 text-xs font-semibold">
                Explore Award Decision
              </Link>
            </div>
          )}
        </div>

      </div>

      {/* Success Popup Modal */}
      {showPopup && txSignature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 backdrop-blur-sm p-4 animate-fade-in-up">
          <div className="card max-w-md w-full bg-white border border-line p-6 shadow-2xl rounded-2xl text-center space-y-6 animate-pulse-glow">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success-700">
              <FileCheck size={32} />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-ink-900">Bid Registered on Solana!</h2>
              <p className="text-xs text-ink-600">
                Your proposal price, schedule timeline, and quality credentials are recorded on the public procurement ledger.
              </p>
            </div>

            {/* Signed Transaction Details */}
            <div className="bg-surface rounded-xl p-3.5 border border-line text-left space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-ink-400 font-semibold uppercase">Tender Account ID</span>
                <span className="font-mono font-bold text-ink-900">#{tenderId}</span>
              </div>
              <div className="flex flex-col gap-1 text-xs">
                <span className="text-ink-400 font-semibold uppercase">Signed Transaction Signature</span>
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
                  navigate(`/explore/${tenderId}`)
                }}
                className="btn-primary w-full py-3 text-sm font-semibold rounded-xl flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={16} /> Go to Explore Tender Page
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
