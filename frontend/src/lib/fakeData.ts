// ---------------------------------------------------------------------------
// Demo-only data for the public /home page. None of this touches the program
// — it exists purely so /home has something to show before a wallet connects.
// Every real dashboard (/authority, /bidder, /explore) reads live on-chain
// accounts through TenderProgramContext.
// ---------------------------------------------------------------------------

export interface FakeTender {
  id: string
  title: string
  description: string
  priceWeight: number
  timelineWeight: number
  status: "open" | "finalized"
  bids: number
  deadline: string
  winnerShort?: string
}

export const fakeTenders: FakeTender[] = [
  {
    id: "demo-1",
    title: "Municipal Road Resurfacing — Ward 7",
    description:
      "12km of arterial road resurfacing with a 2-year durability warranty.",
    priceWeight: 65,
    timelineWeight: 35,
    status: "open",
    bids: 7,
    deadline: "in 2 days",
  },
  {
    id: "demo-2",
    title: "Public School IT Infrastructure Refresh",
    description:
      "Networking, endpoint hardware, and support contract for 14 campuses.",
    priceWeight: 55,
    timelineWeight: 45,
    status: "open",
    bids: 4,
    deadline: "in 5 hours",
  },
  {
    id: "demo-3",
    title: "River Bridge Structural Inspection",
    description: "Full structural survey and certification, deliverable in report form.",
    priceWeight: 40,
    timelineWeight: 60,
    status: "finalized",
    bids: 11,
    deadline: "closed",
    winnerShort: "9fQk21Ab",
  },
]

export const fakeStats = {
  tendersPublished: 128,
  activeBidders: 342,
  totalBidsSubmitted: 1904,
  avgFinalizeTime: "1.4 days",
}
