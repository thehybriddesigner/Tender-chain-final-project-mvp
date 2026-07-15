import { useMemo, useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  CheckCircle2,
  Plus,
  RefreshCw,
  LayoutDashboard,
  ShieldCheck,
  Calendar,
  AlertCircle,
  FileSpreadsheet
} from "lucide-react"
import { useTenderProgram, isOpen } from "../context/TenderProgramContext"
import ConnectPrompt from "../components/ConnectPrompt"
import StatusBanner from "../components/StatusBanner"
import TenderCard from "../components/TenderCard"
import EmptyState from "../components/EmptyState"
import CountdownBadge from "../components/CountdownBadge"

export default function Authority() {
  const {
    publicKey,
    tenders,
    selected,
    setSelected,
    status,
    refreshTenders,
    handleFinalize,
  } = useTenderProgram()

  const navigate = useNavigate()
  const [finalizing, setFinalizing] = useState(false)
  const [localBidsCount, setLocalBidsCount] = useState<number | null>(null)

  const myTenders = useMemo(() => {
    if (!publicKey) return []
    return tenders
      .filter((t) => t.account.authority.toBase58() === publicKey.toBase58())
      .sort(
        (a, b) => b.account.tenderId.toNumber() - a.account.tenderId.toNumber(),
      )
  }, [tenders, publicKey])

  // Count bids for the currently selected tender when it's clicked
  const { fetchBidsForTender } = useTenderProgram()
  useEffect(() => {
    if (selected) {
      fetchBidsForTender(selected.publicKey).then((bids) => {
        setLocalBidsCount(bids.length)
      }).catch(() => setLocalBidsCount(0))
    } else {
      setLocalBidsCount(null)
    }
  }, [selected, fetchBidsForTender])

  if (!publicKey) {
    return (
      <ConnectPrompt message="Connect the wallet you'll publish tenders with to access your authority dashboard." />
    )
  }

  async function onFinalize() {
    if (!selected) return
    setFinalizing(true)
    const result = await handleFinalize(selected.publicKey)
    setFinalizing(false)
    if (result.success && result.signature) {
      navigate(`/explore/${selected.account.tenderId.toString()}`)
    }
  }

  return (
    <div className="space-y-6 pb-12 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-line pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-900 flex items-center gap-2">
            <LayoutDashboard className="text-primary" /> Authority Dashboard
          </h1>
          <p className="text-sm text-ink-600">
            Publish and manage government-issued tenders tied to your connected wallet.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={refreshTenders} className="btn-secondary py-2 px-4 h-11">
            <RefreshCw size={15} /> Refresh
          </button>
          <Link to="/authority/publish" className="btn-primary py-2 px-4 h-11 shadow-lg shadow-primary/25">
            <Plus size={16} /> Publish Tender
          </Link>
        </div>
      </div>

      <StatusBanner status={status} />

      {/* Main dashboard content */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        
        {/* Left Side: Listing Published Tenders */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink-400">
              Published Tenders ({myTenders.length})
            </h2>
            <span className="text-[11px] text-ink-400">Connected: {publicKey.toBase58().slice(0, 6)}...{publicKey.toBase58().slice(-4)}</span>
          </div>

          {myTenders.length === 0 ? (
            <div className="card text-center p-8 flex flex-col items-center justify-center space-y-4 bg-white/50 border border-line">
              <EmptyState
                icon={FileSpreadsheet}
                title="No Tenders Found"
                description="This wallet has not published any procurement tenders. Click 'Publish Tender' to get started."
              />
              <Link to="/authority/publish" className="btn-primary py-2 px-5 mt-2">
                <Plus size={16} /> Publish Your First Tender
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myTenders.map((t) => (
                <TenderCard
                  key={t.publicKey.toBase58()}
                  title={t.account.title}
                  isOpenStatus={isOpen(t)}
                  priceWeight={t.account.priceWeight}
                  timelineWeight={t.account.timelineWeight}
                  deadlineTimestamp={t.account.deadline.toNumber()}
                  winnerShort={t.account.winner?.toBase58().slice(0, 8)}
                  selected={selected?.publicKey.toBase58() === t.publicKey.toBase58()}
                  onClick={() => setSelected(t)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Selected Tender Management Actions */}
        <div className="h-fit space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-ink-400">
            Management Control Panel
          </h2>

          {!selected ? (
            <div className="card p-6 bg-white/50 border border-line text-center py-12">
              <EmptyState
                icon={ShieldCheck}
                title="Select a Tender"
                description="Choose one of your published tenders on the left to view bids or perform finalize audits."
              />
            </div>
          ) : (
            <div className="card space-y-6 bg-white border border-line p-6 shadow-soft relative overflow-hidden">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={isOpen(selected) ? "badge-open text-[10px]" : "badge-closed text-[10px]"}>
                    {isOpen(selected) ? "Accepting Bids" : "Closed / Finalized"}
                  </span>
                  <span className="text-[11px] text-ink-400 font-mono">ID: {selected.account.tenderId.toString()}</span>
                </div>
                <h3 className="text-lg font-bold text-ink-900 leading-tight">
                  {selected.account.title}
                </h3>
                <p className="text-xs text-ink-600 leading-relaxed">
                  {selected.account.description}
                </p>
              </div>

              {/* Specs and scoring details */}
              <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-ink-400 uppercase font-semibold">Price scoring weight</span>
                  <span className="font-bold text-primary">{selected.account.priceWeight}%</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-ink-400 uppercase font-semibold">Timeline scoring weight</span>
                  <span className="font-bold text-success-700">{selected.account.timelineWeight}%</span>
                </div>
                <div className="border-t border-line pt-3 flex justify-between items-center text-xs">
                  <span className="text-ink-400 uppercase font-semibold flex items-center gap-1"><Calendar size={13} /> Bid Deadline</span>
                  <span className="font-medium text-ink-900">
                    {new Date(selected.account.deadline.toNumber() * 1000).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Status details */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <span className="text-xs font-semibold text-ink-600">On-chain Bids submitted</span>
                  <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    {localBidsCount !== null ? localBidsCount : "Calculating..."} bids
                  </span>
                </div>

                {isOpen(selected) ? (
                  <div className="space-y-3 pt-2">
                    <CountdownBadge
                      deadline={selected.account.deadline.toNumber()}
                      isOpenStatus={isOpen(selected)}
                    />
                    <div className="rounded-xl bg-primary/5 border border-primary/10 p-3 flex gap-2">
                      <AlertCircle size={16} className="text-primary shrink-0 mt-0.5" />
                      <p className="text-[11px] text-primary-700 leading-relaxed">
                        Scoring weights are locked on the Solana blockchain. Once the deadline lapses, click 'Finalize' to trigger the contract and select the best offer.
                      </p>
                    </div>
                    
                    <button
                      onClick={onFinalize}
                      disabled={finalizing || (selected.account.deadline.toNumber() > Date.now() / 1000)}
                      className="btn-primary w-full shadow-md disabled:cursor-not-allowed disabled:bg-ink-900/10 disabled:text-ink-400 disabled:shadow-none transition"
                    >
                      <CheckCircle2 size={16} /> 
                      {finalizing ? "Finalizing..." : (selected.account.deadline.toNumber() > Date.now() / 1000 ? "Waiting for Deadline..." : "Finalize & Choose Winner")}
                    </button>
                    {selected.account.deadline.toNumber() > Date.now() / 1000 && (
                      <p className="text-center text-[10px] text-ink-400">
                        Finalization is locked on-chain until the bid timer expires.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 pt-2">
                    <div className="rounded-xl bg-success/5 border border-success/15 p-3 flex gap-2">
                      <ShieldCheck size={16} className="text-success-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-success-700">Tender Finalized</p>
                        <p className="text-[11px] text-success-700/80 leading-relaxed mt-0.5">
                          Winner has been officially awarded on-chain. Results are publicly auditable.
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={() => navigate(`/explore/${selected.account.tenderId.toString()}`)}
                      className="btn-secondary w-full"
                    >
                      View Winner Specifications
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
