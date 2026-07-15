import { PublicKey } from "@solana/web3.js"
import idl from "../tender_tracker.json" // <-- paste your real IDL here as idl.json

export { idl }
export const PROGRAM_ID = new PublicKey((idl as any).address)
export const RPC_URL =
  "https://devnet.helius-rpc.com/?api-key=5a6b809e-4a51-4e6d-b38a-969dbfd6e7b4"
