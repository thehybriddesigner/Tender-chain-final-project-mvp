import { useEffect, useState, useMemo } from "react"
import { useParams, Link } from "react-router-dom"
import {
  ArrowLeft,
  Trophy,
  RefreshCw,
  Clock,
  Building,
  User,
  ExternalLink,
  Gavel,
  FileCheck2,
  Award,
  CheckCircle2,
  ShieldCheck
} from "lucide-react"
import { useTenderProgram, isOpen } from "../context/TenderProgramContext"
import StatusBanner from "../components/StatusBanner"
import ScoreDonut from "../components/ScoreDonut"

export default function ExploreDetail() {
  const { tenderId } = useParams()
  const { tenders, fetchBid, fetchBidsForTender, handleFinalize, status, setStatus, publicKey } = useTenderProgram()

  const [bids, setBids] = useState<any[]>([])
  const [loadingBids, setLoadingBids] = useState(true)
  const [winningBid, setWinningBid] = useState<any | null>(null)
  const [loadingWinner, setLoadingWinner] = useState(false)
  const [finalizing, setFinalizing] = useState(false)
  const [finalizeTxSig, setFinalizeTxSig] = useState<string | null>(null)
  const [showFinalizePopup, setShowFinalizePopup] = useState(false)

  // Find the tender account
  const tender = useMemo(() => {
    if (!tenders || !tenderId) return null
    return tenders.find((t) => t.account.tenderId.toString() === tenderId)
  }, [tenders, tenderId])

  // Clear stale status on mount
  useEffect(() => {
    setStatus("")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Fetch bids submitted for this tender on-chain
  const loadBids = async () => {
    if (!tender) return
    setLoadingBids(true)
    try {
      const allBids = await fetchBidsForTender(tender.publicKey)
      setBids(allBids)
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingBids(false)
    }
  }

  // Load bids when tender is resolved
  useEffect(() => {
    if (tender) {
      loadBids()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tender?.publicKey.toBase58()])

  // Load winning bid data if finalized and winner exists
  useEffect(() => {
    if (tender && tender.account.winner) {
      setLoadingWinner(true)
      fetchBid(tender.account.winner).then((result) => {
        setWinningBid(result)
        setLoadingWinner(false)
      }).catch((err) => {
        console.error("Error fetching winning bid", err)
        setLoadingWinner(false)
      })
    } else {
      setWinningBid(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tender?.account.winner?.toBase58()])

  if (!tender) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center space-y-4 animate-fade-in-up">
        <div className="card p-8 bg-white border border-line">
          <p className="text-sm font-semibold text-ink-600">Resolving tender audit details...</p>
          <div className="mt-4 flex justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        </div>
      </div>
    )
  }

  const isTenderActive = isOpen(tender)
  const winnerPubKey = tender.account.winner

  // Check if connected wallet is the authority who issued this tender
  const isAuthority =
    publicKey && tender.account.authority &&
    publicKey.toBase58() === tender.account.authority.toBase58()

  async function onFinalize() {
    setFinalizing(true)
    const result = await handleFinalize(tender.publicKey)
    setFinalizing(false)
    if (result.success && result.signature) {
      setFinalizeTxSig(result.signature)
      setShowFinalizePopup(true)
      loadBids()
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 animate-fade-in-up">
      {/* Back link */}
      <div>
        <Link to="/explore" className="text-xs font-bold text-primary flex items-center gap-1 hover:underline">
          <ArrowLeft size={13} /> Back to Tenders Explore
        </Link>
      </div>

      <StatusBanner status={status} />

      {/* Grid containing Tender Specs & Finalized Winner Card */}
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        
        {/* Left Card: General Tender Details */}
        <div className="card bg-white border border-line p-6 shadow-soft space-y-5">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <span className={isTenderActive ? "badge-open text-[10px]" : "badge-closed text-[10px]"}>
              {isTenderActive ? "Bidding Open" : "Finalized & Awarded"}
            </span>
            <span className="text-[11px] text-ink-400 font-mono">Tender ID: {tender.account.tenderId.toString()}</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl font-extrabold text-ink-900 leading-tight">
              {tender.account.title}
            </h1>
            <p className="text-sm text-ink-600 leading-relaxed">
              {tender.account.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-xl border border-line bg-surface p-4 text-xs">
            <div className="flex items-center gap-3">
              <ScoreDonut priceWeight={tender.account.priceWeight} timelineWeight={tender.account.timelineWeight} size={48} />
              <div className="space-y-0.5">
                <span className="text-ink-400 uppercase font-semibold block">Formula Configuration</span>
                <span className="font-bold text-ink-900">
                  {tender.account.priceWeight}% Price / {tender.account.timelineWeight}% Time
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 border-l border-line pl-4">
              <div className="space-y-1">
                <span className="text-ink-400 uppercase font-semibold flex items-center gap-1"><Clock size={13} /> Deadline</span>
                <span className="font-semibold text-ink-950 block">
                  {new Date(tender.account.deadline.toNumber() * 1000).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Issuer/Authority Details */}
          <div className="border-t border-line pt-4 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-ink-400 uppercase font-semibold flex items-center gap-1"><Building size={13} /> Authority Issuer</span>
              <a
                href={`https://explorer.solana.com/address/${tender.account.authority.toBase58()}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-primary flex items-center gap-1 hover:underline"
              >
                {tender.account.authority.toBase58().slice(0, 16)}...{tender.account.authority.toBase58().slice(-8)}
                <ExternalLink size={12} />
              </a>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-ink-400 uppercase font-semibold flex items-center gap-1"><FileCheck2 size={13} /> On-chain State Account</span>
              <a
                href={`https://explorer.solana.com/address/${tender.publicKey.toBase58()}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-primary flex items-center gap-1 hover:underline"
              >
                {tender.publicKey.toBase58().slice(0, 16)}...{tender.publicKey.toBase58().slice(-8)}
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>

        {/* Right Card: Winner Panel */}
        <div className="space-y-4 h-fit">
          {winnerPubKey ? (
            <div className="card bg-gradient-to-br from-warning-50/40 via-white to-white border border-warning/30 p-6 shadow-soft relative overflow-hidden space-y-4">
              <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 opacity-10 text-warning-700">
                <Trophy size={140} />
              </div>

              <div className="flex items-center gap-2 border-b border-warning/20 pb-3">
                <div className="p-2 rounded-xl bg-warning/10 text-warning-700">
                  <Trophy size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-ink-900">Awarded Winning Bid</h3>
                  <p className="text-[10px] text-ink-600 font-medium">Determined by the smart contract's formula.</p>
                </div>
              </div>

              {loadingWinner ? (
                <p className="text-xs text-ink-600">Resolving bid particulars...</p>
              ) : winningBid ? (
                <div className="space-y-4">
                  <div className="rounded-xl bg-surface border border-line p-3 space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-ink-400 font-semibold uppercase flex items-center gap-1"><User size={13} /> Bidder Key</span>
                      <a
                        href={`https://explorer.solana.com/address/${winningBid.bidder.toBase58()}?cluster=devnet`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-primary flex items-center gap-1 hover:underline text-[11px]"
                      >
                        {winningBid.bidder.toBase58().slice(0, 8)}...{winningBid.bidder.toBase58().slice(-6)}
                        <ExternalLink size={11} />
                      </a>
                    </div>
                    <div className="flex justify-between items-center text-xs border-t border-line/60 pt-2">
                      <span className="text-ink-400 font-semibold uppercase">Pricing Offered</span>
                      <span className="font-bold text-ink-950">{winningBid.price.toString()} SOL</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-ink-400 font-semibold uppercase">Timeline Commitment</span>
                      <span className="font-bold text-ink-950">{winningBid.timelineDays} days</span>
                    </div>
                    {winningBid.qualityCert && (
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-ink-400 font-semibold uppercase">Quality Certificate</span>
                        <span className="font-semibold text-success-700 bg-success/10 px-2 py-0.5 rounded text-[10px]">
                          {winningBid.qualityCert}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-ink-400 flex flex-col gap-1 border-t border-line/60 pt-3">
                    <span>Winner Bid PDA Account</span>
                    <a
                      href={`https://explorer.solana.com/address/${winnerPubKey.toBase58()}?cluster=devnet`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-primary flex items-center gap-0.5 hover:underline break-all"
                    >
                      {winnerPubKey.toBase58()}
                      <ExternalLink size={10} className="shrink-0" />
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-ink-600">Error resolving winning bid account. Details are available on Solana explorer.</p>
              )}
            </div>
          ) : (
            <div className="card border border-line p-6 bg-white shadow-soft text-center py-10 space-y-4">
              <div className="mx-auto h-12 w-12 rounded-full bg-ink-900/5 text-ink-400 flex items-center justify-center">
                <Award size={24} />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-ink-900">Finalization Pending</h3>
                <p className="text-xs text-ink-600">
                  {isTenderActive 
                    ? "Bidding is currently open. Bidders can submit proposals." 
                    : "Bidding closed. The authority must now trigger finalizeTender to select the winner."}
                </p>
              </div>

              {/* Authority: show Finalize button */}
              {isAuthority && !isTenderActive && (
                <button
                  onClick={onFinalize}
                  disabled={finalizing}
                  className="btn-primary w-full text-xs font-semibold py-2.5 flex items-center justify-center gap-2"
                >
                  {finalizing ? (
                    <><RefreshCw size={14} className="animate-spin" /> Finalizing...</>
                  ) : (
                    <><ShieldCheck size={14} /> Finalize Tender & Select Winner</>
                  )}
                </button>
              )}

              {/* Authority: tender still open — show manage message */}
              {isAuthority && isTenderActive && (
                <p className="text-xs text-primary font-semibold">
                  You are the authority. You can finalize this tender after the deadline passes.
                </p>
              )}

              {/* Non-authority bidder: show bid button */}
              {!isAuthority && isTenderActive && (
                <Link to={`/bid/${tenderId}`} className="btn-primary w-full text-xs font-semibold py-2.5">
                  <Gavel size={14} /> Submit a Bid Proposal
                </Link>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Submitted Bids Log */}
      <div className="card bg-white border border-line p-6 shadow-soft space-y-5">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <Gavel className="text-primary" size={18} />
            <h2 className="text-sm font-bold text-ink-900">Submitted Proposals ({bids.length})</h2>
          </div>
          <button onClick={loadBids} disabled={loadingBids} className="btn-ghost py-1 px-3 flex items-center gap-1.5 text-xs">
            <RefreshCw size={12} className={loadingBids ? "animate-spin" : ""} /> Refresh Bids
          </button>
        </div>

        {loadingBids ? (
          <div className="text-center py-10">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
            <p className="text-xs text-ink-400 mt-2">Loading proposal records from block ledger...</p>
          </div>
        ) : bids.length === 0 ? (
          <p className="text-xs text-ink-600 text-center py-8">No bids have been submitted for this tender yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-line text-ink-400 uppercase font-semibold">
                  <th className="py-2.5 font-bold">Bidder Account</th>
                  <th className="py-2.5 font-bold">Pricing Offered</th>
                  <th className="py-2.5 font-bold">Timeline Commit</th>
                  <th className="py-2.5 font-bold">Credentials</th>
                  <th className="py-2.5 font-bold">On-chain Account</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {bids.map((b) => {
                  const isWinner = winnerPubKey && winnerPubKey.toBase58() === b.publicKey.toBase58()
                  return (
                    <tr key={b.publicKey.toBase58()} className={`hover:bg-surface transition-colors ${isWinner ? "bg-warning-50/20" : ""}`}>
                      <td className="py-3 font-mono">
                        <a
                          href={`https://explorer.solana.com/address/${b.account.bidder.toBase58()}?cluster=devnet`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline flex items-center gap-1"
                        >
                          {b.account.bidder.toBase58().slice(0, 8)}...{b.account.bidder.toBase58().slice(-6)}
                          {isWinner && <Trophy size={11} className="text-warning-700 fill-warning" />}
                        </a>
                      </td>
                      <td className="py-3 font-medium text-ink-900">{b.account.price.toString()} SOL</td>
                      <td className="py-3 font-medium text-ink-900">{b.account.timelineDays} days</td>
                      <td className="py-3">
                        <span className="font-semibold text-ink-600 bg-ink-900/5 px-2 py-0.5 rounded text-[10px]">
                          {b.account.qualityCert || "None"}
                        </span>
                      </td>
                      <td className="py-3 font-mono text-ink-400">
                        <a
                          href={`https://explorer.solana.com/address/${b.publicKey.toBase58()}?cluster=devnet`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline hover:text-primary flex items-center gap-0.5"
                        >
                          {b.publicKey.toBase58().slice(0, 6)}...{b.publicKey.toBase58().slice(-4)}
                          <ExternalLink size={10} />
                        </a>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Finalize Success Popup */}
      {showFinalizePopup && finalizeTxSig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 backdrop-blur-sm p-4 animate-fade-in-up">
          <div className="card max-w-md w-full bg-white border border-line p-6 shadow-2xl rounded-2xl text-center space-y-6 animate-pulse-glow">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success-700">
              <ShieldCheck size={32} />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-ink-900">Tender Finalized!</h2>
              <p className="text-xs text-ink-600">
                The winner has been computed by the on-chain scoring formula and recorded permanently on Solana.
              </p>
            </div>

            <div className="bg-surface rounded-xl p-3.5 border border-line text-left space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-ink-400 font-semibold uppercase">Tender ID</span>
                <span className="font-mono font-bold text-ink-900">#{tenderId}</span>
              </div>
              <div className="flex flex-col gap-1 text-xs">
                <span className="text-ink-400 font-semibold uppercase">Finalization Tx Signature</span>
                <a
                  href={`https://explorer.solana.com/tx/${finalizeTxSig}?cluster=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[10px] text-primary flex items-center gap-1 hover:underline break-all"
                >
                  {finalizeTxSig.slice(0, 32)}...
                  <ExternalLink size={12} className="shrink-0" />
                </a>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowFinalizePopup(false)}
                className="btn-primary w-full py-3 text-sm font-semibold rounded-xl flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={16} /> View Updated Results
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
