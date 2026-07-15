import { NavLink, Outlet, useLocation } from "react-router-dom"
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"
import { Gavel, Home, LayoutDashboard, ScrollText } from "lucide-react"
import { PROGRAM_ID } from "../lib/constants"

const navItems = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/authority", label: "Authority", icon: LayoutDashboard },
  { to: "/bid", label: "Bids", icon: Gavel },
  { to: "/explore", label: "Explore", icon: ScrollText },
]

export default function Layout() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith("/authority")

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-20 border-b border-line bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <img 
                src={isAdmin ? "/logo-stacked.png" : "/logo-straight.png"} 
                alt="TenderChain Logo" 
                className={`w-auto object-contain style-logo-sync ${isAdmin ? "h-10" : "h-7"}`} 
              />
              <span className="badge-devnet">DEVNET</span>
            </div>

            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-ink-600 hover:bg-ink-900/5 hover:text-ink-900"
                    }`
                  }
                >
                  <Icon size={15} />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>

          <WalletMultiButton />
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto border-t border-line px-4 py-2 md:hidden">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-ink-600 hover:bg-ink-900/5"
                }`
              }
            >
              <Icon size={13} />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>

      <footer className="mx-auto max-w-6xl px-6 py-8 text-xs text-ink-400">
        Program {PROGRAM_ID.toBase58().slice(0, 8)}... · Solana devnet
      </footer>
    </div>
  )
}
