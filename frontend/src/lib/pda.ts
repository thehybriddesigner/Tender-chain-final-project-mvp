import { PublicKey } from "@solana/web3.js"
import { BN } from "@coral-xyz/anchor"
import { PROGRAM_ID } from "./constants"

// ---------- PDA helpers (must match Rust seeds exactly) ----------
export function getTenderPda(tenderId: number): PublicKey {
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from("tender"), new BN(tenderId).toArrayLike(Buffer, "le", 8)],
    PROGRAM_ID,
  )
  return pda
}

export function getBidPda(tenderId: number, bidder: PublicKey): PublicKey {
  const [pda] = PublicKey.findProgramAddressSync(
    [
      Buffer.from("bid"),
      new BN(tenderId).toArrayLike(Buffer, "le", 8),
      bidder.toBuffer(),
    ],
    PROGRAM_ID,
  )
  return pda
}
