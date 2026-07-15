import { useEffect, useState } from "react"
import type { PublicKey } from "@solana/web3.js"
import { useTenderProgram } from "../context/TenderProgramContext"

// The `winner` field stored on a Tender account is the address of the
// winning *Bid* account (a PDA) — not the bidder's wallet. This hook
// resolves that PDA into the actual Bid data (bidder, price, timeline,
// quality cert) so the UI can show something readable.
export function useWinningBid(winnerPda: PublicKey | null | undefined) {
  const { fetchBid } = useTenderProgram()
  const [bid, setBid] = useState<any | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false

    if (!winnerPda) {
      setBid(null)
      return
    }

    setLoading(true)
    fetchBid(winnerPda).then((result) => {
      if (!cancelled) {
        setBid(result)
        setLoading(false)
      }
    })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winnerPda?.toBase58()])

  return { bid, loading }
}
