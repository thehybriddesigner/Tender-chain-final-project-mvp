import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react"
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui"
import "@solana/wallet-adapter-react-ui/styles.css"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { RPC_URL } from "./lib/constants"
import { TenderProgramProvider } from "./context/TenderProgramContext"
import Layout from "./components/Layout"
import Home from "./pages/Home"
import Authority from "./pages/Authority"
import PublishTender from "./pages/PublishTender"
import BidListing from "./pages/BidListing"
import BidSubmit from "./pages/BidSubmit"
import Explore from "./pages/Explore"
import ExploreDetail from "./pages/ExploreDetail"

export default function App() {
  return (
    <ConnectionProvider endpoint={RPC_URL}>
      <WalletProvider wallets={[]} autoConnect={false}>
        <WalletModalProvider>
          <TenderProgramProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<Navigate to="/home" replace />} />
                  <Route path="/home" element={<Home />} />
                  <Route path="/authority" element={<Authority />} />
                  <Route path="/authority/publish" element={<PublishTender />} />
                  <Route path="/bid" element={<BidListing />} />
                  <Route path="/bid/:tenderId" element={<BidSubmit />} />
                  <Route path="/explore" element={<Explore />} />
                  <Route path="/explore/:tenderId" element={<ExploreDetail />} />
                  <Route path="*" element={<Navigate to="/home" replace />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </TenderProgramProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  )
}
