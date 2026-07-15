import { Wallet } from "lucide-react"
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"

export default function ConnectPrompt({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[18px] border border-line bg-white px-6 py-20 text-center shadow-softer">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Wallet size={24} />
      </div>
      <h2 className="mt-5 text-lg font-bold text-ink-900">Connect your wallet</h2>
      <p className="mt-1.5 max-w-sm text-sm text-ink-400">{message}</p>
      <div className="mt-6">
        <WalletMultiButton />
      </div>
    </div>
  )
}
