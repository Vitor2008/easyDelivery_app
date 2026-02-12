"use client"

import { useState } from "react"
import { useStore } from "@/lib/store"

const pageTitles: Record<string, string> = {
  home: "Home",
  orders: "Pedidos",
  products: "Produtos",
  company: "Empresa",
  settings: "Configurações",
  reports: "Relatórios",
}

interface TopBarProps {
  currentPage: string
  onMenuClick: () => void
}

export function TopBar({ currentPage, onMenuClick }: TopBarProps) {
  const auth = useStore((s) => s.auth)
  const signout = useStore((s) => s.signout)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-border bg-background px-4">
      <button
        onClick={onMenuClick}
        className="rounded-md p-1.5 hover:bg-accent md:hidden"
        aria-label="Toggle sidebar"
      >
        <svg className="size-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <h1 className="font-display text-xl font-semibold text-foreground">
        {pageTitles[currentPage] || "Dashboard"}
      </h1>

      <div className="ml-auto flex items-center gap-3">
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm hover:bg-accent transition-colors"
            aria-expanded={menuOpen}
            aria-haspopup="true"
          >
            <div className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
              {auth?.name?.charAt(0) || "A"}
            </div>
            <span className="hidden text-foreground sm:inline">{auth?.name || "Admin"}</span>
            <svg className="size-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} aria-hidden="true" />
              <div className="absolute right-0 top-full z-50 mt-1 w-48 rounded-lg border border-border bg-popover p-1 shadow-sm">
                <div className="px-3 py-2 border-b border-border mb-1">
                  <p className="text-sm font-medium text-popover-foreground">{auth?.name}</p>
                  <p className="text-xs text-muted-foreground">{auth?.email}</p>
                </div>
                <button
                  onClick={() => {
                    setMenuOpen(false)
                    signout()
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-popover-foreground hover:bg-accent transition-colors"
                >
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
