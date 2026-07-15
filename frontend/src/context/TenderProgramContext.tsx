import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { Connection, PublicKey, SystemProgram } from "@solana/web3.js"
import { AnchorProvider, BN, Program } from "@coral-xyz/anchor"
import { useAnchorWallet, useWallet } from "@solana/wallet-adapter-react"
import { idl, PROGRAM_ID, RPC_URL } from "../lib/constants"
import { getBidPda, getTenderPda } from "../lib/pda"

// ---------- shared "is this tender still accepting bids" helper ----------
export const isOpen = (t: any) => "open" in t.account.status

export interface TransactionResult {
  success: boolean
  signature?: string
  tenderId?: number
  error?: string
}

interface TenderProgramContextValue {
  program: Program | null
  tenders: any[]
  selected: any | null
  setSelected: (t: any | null) => void
  status: string
  setStatus: (s: string) => void
  publicKey: PublicKey | null
  connected: boolean
  refreshTenders: () => Promise<void>
  fetchBid: (bidPda: PublicKey) => Promise<any | null>
  fetchBidsForTender: (tenderPubKey: PublicKey) => Promise<any[]>
  handleCreateTender: (params: {
    title: string
    description: string
    priceWeight: number
    timelineWeight: number
    minutesUntilDeadline: number
  }) => Promise<TransactionResult>
  handleSubmitBid: (params: {
    bidPrice: string
    bidTimeline: string
    bidCert: string
    tenderPubKey?: PublicKey
    tenderIdNumber?: number
  }) => Promise<TransactionResult>
  handleFinalize: (tenderPubKey?: PublicKey) => Promise<TransactionResult>
}

const TenderProgramCtx = createContext<TenderProgramContextValue | null>(null)

export function TenderProgramProvider({ children }: { children: ReactNode }) {
  const wallet = useAnchorWallet()
  const walletContext = useWallet()
  const { publicKey } = walletContext
  const [program, setProgram] = useState<Program | null>(null)
  const [tenders, setTenders] = useState<any[]>([])
  const [selected, setSelected] = useState<any | null>(null)
  const [status, setStatus] = useState("")

  useEffect(() => {
    if (!wallet) {
      setProgram(null)
      return
    }
    const connection = new Connection(RPC_URL, "confirmed")
    const provider = new AnchorProvider(connection, wallet, {
      commitment: "confirmed",
    })
    setProgram(new Program(idl as any, provider))
  }, [wallet])

  async function refreshTenders() {
    if (!program) return
    try {
      const all = await (program.account as any).tender.all()
      setTenders(all)
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    refreshTenders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [program])

  // Resolves a Bid PDA (e.g. tender.account.winner) into its full account
  // data — the winner field only stores the Bid account's address, not the
  // bidder's wallet, so callers that want a human-readable winner need this.
  async function fetchBid(bidPda: PublicKey): Promise<any | null> {
    if (!program) return null
    try {
      return await (program.account as any).bid.fetch(bidPda)
    } catch (e) {
      console.error(e)
      return null
    }
  }

  // Fetches all bids submitted for a specific tender on-chain
  async function fetchBidsForTender(tenderPubKey: PublicKey): Promise<any[]> {
    if (!program) return []
    try {
      const bids = await (program.account as any).bid.all([
        {
          memcmp: {
            offset: 8,
            bytes: tenderPubKey.toBase58(),
          },
        },
      ])
      return bids
    } catch (e) {
      console.error("Error fetching bids", e)
      return []
    }
  }

  async function handleCreateTender({
    title,
    description,
    priceWeight,
    timelineWeight,
    minutesUntilDeadline,
  }: {
    title: string
    description: string
    priceWeight: number
    timelineWeight: number
    minutesUntilDeadline: number
  }): Promise<TransactionResult> {
    if (!program || !publicKey || !wallet) {
      console.log("DEBUG: missing program, wallet or publicKey", {
        program,
        wallet,
        publicKey,
      })
      return { success: false, error: "Wallet not connected" }
    }

    try {
      console.log("DEBUG: starting create_tender")
      setStatus("Sending create_tender transaction... approve it in your wallet.")

      const tenderId = Math.floor(Date.now() / 1000)
      const tenderPda = getTenderPda(tenderId)
      const deadline = Math.floor(Date.now() / 1000) + minutesUntilDeadline * 60

      console.log("DEBUG: computed values", {
        tenderId,
        tenderPda: tenderPda.toBase58(),
        deadline,
      })

      const builder = program.methods
        .createTender(
          new BN(tenderId),
          title,
          description,
          priceWeight,
          timelineWeight,
          new BN(deadline),
        )
        .accounts({
          payer: publicKey,
          tender: tenderPda,
          systemProgram: SystemProgram.programId,
        })

      console.log("STEP 1")
      const tx = await builder.transaction()

      console.log("STEP 2", tx)
      const provider = program.provider as AnchorProvider

      console.log("STEP A")
      const latest = await provider.connection.getLatestBlockhash()

      console.log("STEP B", latest)
      tx.feePayer = publicKey
      tx.recentBlockhash = latest.blockhash

      console.log("STEP C")
      const signed = await provider.wallet.signTransaction(tx)

      console.log("STEP D", signed)
      const sig = await provider.connection.sendRawTransaction(
        signed.serialize(),
      )

      console.log("STEP E", sig)
      await provider.connection.confirmTransaction({
        signature: sig,
        blockhash: latest.blockhash,
        lastValidBlockHeight: latest.lastValidBlockHeight,
      })

      console.log("STEP F")
      setStatus(`Tender created!\n${sig}`)

      await refreshTenders()
      console.log("DEBUG: refreshTenders done")
      return { success: true, signature: sig, tenderId }
    } catch (err: any) {
      console.log("DEBUG: caught error in handleCreateTender:", err)
      console.error(err)
      const errMsg = err.message ?? err.toString()
      setStatus(`Error: ${errMsg}`)
      return { success: false, error: errMsg }
    }
  }

  async function handleSubmitBid({
    bidPrice,
    bidTimeline,
    bidCert,
    tenderPubKey,
    tenderIdNumber,
  }: {
    bidPrice: string
    bidTimeline: string
    bidCert: string
    tenderPubKey?: PublicKey
    tenderIdNumber?: number
  }): Promise<TransactionResult> {
    const targetKey = tenderPubKey ?? selected?.publicKey
    let targetId = tenderIdNumber
    if (!targetId && selected) {
      targetId = selected.account.tenderId.toNumber()
    }

    if (!program || !publicKey || !targetKey || !targetId) {
      return { success: false, error: "Missing program context, wallet, or tender target" }
    }

    try {
      setStatus("Sending submit_bid transaction... approve it in your wallet.")
      const bidPda = getBidPda(targetId, publicKey)

      // Prevent duplicate bids from the same wallet for the same tender
      const existingBid = await fetchBid(bidPda)
      if (existingBid) {
        setStatus("Error: You have already submitted a proposal for this tender.")
        return { success: false, error: "Bid already exists" }
      }
      console.log("Before rpc()")
      const sig = await program.methods
        .submitBid(
          new BN(targetId),
          new BN(Number(bidPrice)),
          Number(bidTimeline),
          bidCert,
        )
        .accounts({
          bidder: publicKey,
          bid: bidPda,
          tender: targetKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc()
      console.log("After rpc()")
      setStatus("Bid submitted!")
      return { success: true, signature: sig }
    } catch (err: any) {
      console.error(err)
      const code = err?.error?.errorCode?.code
      const errMsg = code === "DeadlinePassed"
        ? "Bidding has closed for this tender."
        : (err.message ?? err.toString())
      setStatus(`Error: ${errMsg}`)
      return { success: false, error: errMsg }
    }
  }

  async function handleFinalize(tenderPubKey?: PublicKey): Promise<TransactionResult> {
    const targetKey = tenderPubKey ?? selected?.publicKey
    if (!program || !publicKey || !targetKey) {
      return { success: false, error: "Missing program context, wallet, or tender target" }
    }

    try {
      setStatus("Finding all bids for this tender...")
      const allBidAccounts = await (program.account as any).bid.all([
        { memcmp: { offset: 8, bytes: targetKey.toBase58() } },
      ])
      const remainingAccounts = allBidAccounts.map((a: any) => ({
        pubkey: a.publicKey,
        isWritable: false,
        isSigner: false,
      }))

      setStatus(
        `Finalizing with ${remainingAccounts.length} bid(s)... approve in your wallet.`,
      )
      const sig = await program.methods
        .finalizeTender()
        .accounts({ tender: targetKey, authority: publicKey })
        .remainingAccounts(remainingAccounts)
        .rpc()

      setStatus("Tender finalized!")
      await refreshTenders()
      return { success: true, signature: sig }
    } catch (err: any) {
      console.error(err)
      const code = err?.error?.errorCode?.code
      const errMsg = code === "Unauthorized"
        ? "Only the tender's authority can finalize it."
        : (err.message ?? err.toString())
      setStatus(`Error: ${errMsg}`)
      return { success: false, error: errMsg }
    }
  }

  const value: TenderProgramContextValue = {
    program,
    tenders,
    selected,
    setSelected,
    status,
    setStatus,
    publicKey: publicKey ?? null,
    connected: walletContext.connected,
    refreshTenders,
    fetchBid,
    fetchBidsForTender,
    handleCreateTender,
    handleSubmitBid,
    handleFinalize,
  }

  return (
    <TenderProgramCtx.Provider value={value}>
      {children}
    </TenderProgramCtx.Provider>
  )
}

export function useTenderProgram() {
  const ctx = useContext(TenderProgramCtx)
  if (!ctx) {
    throw new Error(
      "useTenderProgram must be used within a TenderProgramProvider",
    )
  }
  return ctx
}
