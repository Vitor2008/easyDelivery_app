"use client"

import { useState } from "react"
import { useStore } from "@/lib/store"
import { AppSidebar } from "@/components/app-sidebar"
import { TopBar } from "@/components/top-bar"
import { ToastManager } from "@/components/toast-manager"
import { LoginPage } from "@/components/pages/login"
import { HomePage } from "@/components/pages/home"
import { OrdersPage } from "@/components/pages/orders"
import { ProductsPage } from "@/components/pages/products"
import { CompanyPage } from "@/components/pages/company"
import { SettingsPage } from "@/components/pages/settings"
import { ReportsPage } from "@/components/pages/reports"

export default function Page() {
  const auth = useStore((s) => s.auth)
  const [currentPage, setCurrentPage] = useState("home")
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (!auth) {
    return (
      <>
        <LoginPage onSuccess={() => setCurrentPage("home")} />
        <ToastManager />
      </>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar
          currentPage={currentPage}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 overflow-y-auto">
          {currentPage === "home" && <HomePage onNavigate={setCurrentPage} />}
          {currentPage === "orders" && <OrdersPage />}
          {currentPage === "products" && <ProductsPage />}
          {currentPage === "company" && <CompanyPage />}
          {currentPage === "settings" && <SettingsPage />}
          {currentPage === "reports" && <ReportsPage />}
        </main>
      </div>
      <ToastManager />
    </div>
  )
}
