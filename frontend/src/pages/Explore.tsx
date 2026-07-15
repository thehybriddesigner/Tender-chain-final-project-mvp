import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  CheckCircle2,
  RefreshCw,
  ScrollText,
  Trophy,
  Search,
  Filter,
  ArrowUpDown
} from "lucide-react"
import { useTenderProgram, isOpen } from "../context/TenderProgramContext"
import ConnectPrompt from "../components/ConnectPrompt"
import StatCard from "../components/StatCard"
import TenderCard from "../components/TenderCard"
import EmptyState from "../components/EmptyState"

export default function Explore() {
  const navigate = useNavigate()
  const { publicKey, tenders, refreshTenders } = useTenderProgram()

  const [searchText, setSearchText] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "finalized">("all")
  const [sortBy, setSortBy] = useState<"newest" | "deadline">("newest")

  const finalized = useMemo(() => tenders.filter((t) => !isOpen(t)), [tenders])
  const openCount = tenders.length - finalized.length
  const withWinner = finalized.filter((t) => t.account.winner).length

  // Filter and sort tenders list
  const filteredTenders = useMemo(() => {
    let result = [...tenders]

    // Text search
    if (searchText.trim()) {
      const query = searchText.toLowerCase()
      result = result.filter(
        (t) =>
          t.account.title.toLowerCase().includes(query) ||
          t.account.description.toLowerCase().includes(query),
      )
    }

    // Status filter
    if (statusFilter === "open") {
      result = result.filter(isOpen)
    } else if (statusFilter === "finalized") {
      result = result.filter((t) => !isOpen(t))
    }

    // Sorting
    if (sortBy === "newest") {
      result.sort(
        (a, b) =>
          b.account.tenderId.toNumber() - a.account.tenderId.toNumber(),
      )
    } else if (sortBy === "deadline") {
      result.sort(
        (a, b) =>
          a.account.deadline.toNumber() - b.account.deadline.toNumber(),
      )
    }

    return result
  }, [tenders, searchText, statusFilter, sortBy])

  if (!publicKey) {
    return (
      <ConnectPrompt message="Connect a wallet to explore the complete historical directory of procurement tenders and results." />
    )
  }

  return (
    <div className="space-y-6 pb-12 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-line pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-900 flex items-center gap-2">
            <ScrollText className="text-primary" /> Public Procurement Registry
          </h1>
          <p className="text-sm text-ink-600">
            Explore all current and historical government procurement tenders recorded on the block ledger.
          </p>
        </div>
        <button onClick={refreshTenders} className="btn-secondary self-start sm:self-auto py-2 px-4 h-11">
          <RefreshCw size={15} /> Refresh Registry
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard icon={ScrollText} label="Total Tenders" value={tenders.length} />
        <StatCard
          icon={CheckCircle2}
          label="Finalized & Awarded"
          value={finalized.length}
          tone="success"
        />
        <StatCard
          icon={Trophy}
          label="Recorded Winners"
          value={withWinner}
          tone="warning"
        />
        <StatCard
          icon={ScrollText}
          label="Active Openings"
          value={openCount}
          tone="info"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="card p-4 bg-white border border-line flex flex-col md:flex-row gap-4 items-center justify-between shadow-soft">
        
        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            className="input-field pl-10"
            placeholder="Search tenders by keyword..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        {/* Filters and sorting */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Status select */}
          <div className="flex items-center gap-2 text-xs text-ink-600 font-semibold w-full sm:w-auto">
            <Filter size={14} className="text-ink-400" />
            <span>Status:</span>
            <select
              className="input-field py-1.5 px-3 min-w-[120px]"
              value={statusFilter}
              onChange={(e: any) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Tenders</option>
              <option value="open">Open / Active</option>
              <option value="finalized">Finalized</option>
            </select>
          </div>

          {/* Sort select */}
          <div className="flex items-center gap-2 text-xs text-ink-600 font-semibold w-full sm:w-auto">
            <ArrowUpDown size={14} className="text-ink-400" />
            <span>Sort:</span>
            <select
              className="input-field py-1.5 px-3 min-w-[140px]"
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="deadline">Nearest Deadline</option>
            </select>
          </div>
        </div>
      </div>

      {/* Listing Grid */}
      {filteredTenders.length === 0 ? (
        <div className="card text-center py-16 bg-white/50 border border-line">
          <EmptyState
            icon={ScrollText}
            title="No Registry Accounts Found"
            description="Adjust your search keywords or filter values to locate historical entries."
          />
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTenders.map((t) => (
            <TenderCard
              key={t.publicKey.toBase58()}
              title={t.account.title}
              isOpenStatus={isOpen(t)}
              priceWeight={t.account.priceWeight}
              timelineWeight={t.account.timelineWeight}
              deadlineTimestamp={t.account.deadline.toNumber()}
              winnerShort={t.account.winner?.toBase58().slice(0, 8)}
              onClick={() => navigate(`/explore/${t.account.tenderId.toString()}`)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
