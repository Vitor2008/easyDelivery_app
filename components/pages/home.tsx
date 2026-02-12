"use client"

import React from "react"

import { useEffect, useState, useCallback } from "react"
import { useStore } from "@/lib/store"
import type { KPIs, Series } from "@/lib/types"
import { formatMoneyShort, formatDate } from "@/lib/formatters"

export function HomePage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const getKPIs = useStore((s) => s.getKPIs)
  const getSeries = useStore((s) => s.getSeries)
  const orders = useStore((s) => s.orders)
  const [kpis, setKpis] = useState<KPIs | null>(null)
  const [series, setSeries] = useState<Series | null>(null)
  const [timeRange, setTimeRange] = useState<"today" | "7d" | "30d">("today")

  const load = useCallback(async () => {
    const now = new Date()
    const from = new Date(now.getTime() - (timeRange === "today" ? 86400000 : timeRange === "7d" ? 604800000 : 2592000000))
    const range = { from: from.toISOString(), to: now.toISOString() }
    const [k, s] = await Promise.all([getKPIs(range), getSeries(range)])
    setKpis(k)
    setSeries(s)
  }, [getKPIs, getSeries, timeRange])

  useEffect(() => { load() }, [load])

  const recentOrders = orders.slice(0, 5)
  const ordersInPrep = orders.filter((o) => o.status === "PREPARING").length
  const slaAtRisk = orders.filter((o) => {
    if (o.status === "DELIVERED" || o.status === "CANCELED") return false
    const elapsed = (Date.now() - new Date(o.createdAtUTC).getTime()) / 60000
    const target = o.sla.prepTargetMin + (o.sla.deliveryTargetMin || 0)
    return elapsed / target >= (o.sla.warnThresholdPct || 80) / 100
  }).length

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <KPICard label="Pedidos Hoje" value={kpis ? String(kpis.orders) : "--"} sub={`${kpis?.deliveryPct || 0}% delivery`} />
        <KPICard label="Receita Hoje" value={kpis ? formatMoneyShort(kpis.revenue) : "--"} sub="Pedidos entregues" />
        <KPICard label="Ticket Médio" value={kpis ? formatMoneyShort(kpis.avgTicket) : "--"} sub="Por pedido entregue" />
        <KPICard label="Em Preparação" value={String(ordersInPrep)} sub="Pedidos ativos" />
        <KPICard label="SLA em Risco" value={String(slaAtRisk)} sub="Necessita atenção" alert={slaAtRisk > 0} />
      </div>

      {/* Charts Section */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Top Products */}
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-card-foreground">Principais produtos</h2>
            <div className="flex gap-1">
              {(["today", "7d", "30d"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setTimeRange(r)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    timeRange === r
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  {r === "today" ? "Hoje" : r === "7d" ? "7 dias" : "30 dias"}
                </button>
              ))}
            </div>
          </div>
          {series && <TopProductsChart data={series.topProducts.slice(0, 5)} />}
        </div>

        {/* Orders by Hour */}
        <div className="rounded-lg border border-border bg-card p-4">
          <h2 className="mb-3 font-display text-base font-semibold text-card-foreground">Pedidos por hora</h2>
          {series && <OrdersByHourChart data={series.ordersPerHour} />}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Activity */}
        <div className="rounded-lg border border-border bg-card p-4">
          <h2 className="mb-3 font-display text-base font-semibold text-card-foreground">Atividades Recentes</h2>
          <ul className="flex flex-col gap-2">
            {recentOrders.map((order) => {
              const lastEvent = order.timeline[order.timeline.length - 1]
              return (
                <li key={order.id} className="flex items-start gap-3 py-1.5">
                  <div className="mt-1 size-2 shrink-0 rounded-full bg-chart-1" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-card-foreground">
                      <span className="font-medium">{order.code}</span>
                      {" "}{lastEvent?.message || order.status}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(lastEvent?.at || order.createdAtUTC)}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Quick Actions */}
        <div className="rounded-lg border border-border bg-card p-4">
          <h2 className="mb-3 font-display text-base font-semibold text-card-foreground">Ações rápidas</h2>
          <div className="flex flex-col gap-2">
            <QuickAction label="Adicionar produto" desc="Criar um novo item de menu" onClick={() => onNavigate("products")} icon={
              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            } />
            <QuickAction label="Abrir pedidos" desc="Visualizar e gerenciar pedidos ativos" onClick={() => onNavigate("orders")} icon={
              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            } />
            <QuickAction label="Configurar entrega" desc="Definir taxas, SLA e regras de entrega" onClick={() => onNavigate("settings")} icon={
              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            } />
          </div>
        </div>
      </div>
    </div>
  )
}

function KPICard({ label, value, sub, alert }: { label: string; value: string; sub: string; alert?: boolean }) {
  return (
    <div className={`rounded-lg border bg-card p-4 shadow-sm ${alert ? "border-destructive/50" : "border-border"}`}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={`mt-1 font-display text-2xl font-semibold ${alert ? "text-destructive" : "text-card-foreground"}`}>{value}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>
    </div>
  )
}

function QuickAction({ label, desc, onClick, icon }: { label: string; desc: string; onClick: () => void; icon: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 rounded-md border border-border px-3 py-3 text-left transition-colors hover:bg-accent"
    >
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-card-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
    </button>
  )
}

function TopProductsChart({ data }: { data: { name: string; revenue: number; qty: number }[] }) {
  if (data.length === 0) return <p className="py-4 text-center text-sm text-muted-foreground">No data</p>
  const maxRev = Math.max(...data.map((d) => d.revenue))
  return (
    <div className="flex flex-col gap-2.5">
      {data.map((d, i) => (
        <div key={d.name} className="flex items-center gap-3">
          <span className="w-28 shrink-0 truncate text-xs text-card-foreground">{d.name}</span>
          <div className="relative flex-1 h-5 rounded-sm bg-muted overflow-hidden">
            <div
              className={`absolute inset-y-0 left-0 rounded-sm ${i === 0 ? "bg-chart-1" : i === 1 ? "bg-chart-2" : i === 2 ? "bg-chart-3" : i === 3 ? "bg-chart-4" : "bg-chart-5"}`}
              style={{ width: `${(d.revenue / maxRev) * 100}%` }}
            />
          </div>
          <span className="w-16 shrink-0 text-right text-xs text-muted-foreground">{formatMoneyShort(d.revenue)}</span>
        </div>
      ))}
    </div>
  )
}

function OrdersByHourChart({ data }: { data: { hour: string; count: number }[] }) {
  if (data.length === 0) return <p className="py-4 text-center text-sm text-muted-foreground">No data</p>
  const maxCount = Math.max(...data.map((d) => d.count), 1)
  const barWidth = Math.max(16, Math.floor(280 / Math.max(data.length, 1)))
  const chartWidth = data.length * (barWidth + 4)
  const chartHeight = 120
  return (
    <div className="overflow-x-auto">
      <svg width={Math.max(chartWidth, 200)} height={chartHeight + 24} className="block">
        {data.map((d, i) => {
          const h = (d.count / maxCount) * chartHeight
          const x = i * (barWidth + 4)
          return (
            <g key={d.hour}>
              <rect className="fill-chart-1" x={x} y={chartHeight - h} width={barWidth} height={h} rx={2} />
              <text x={x + barWidth / 2} y={chartHeight + 14} textAnchor="middle" className="fill-muted-foreground text-[10px]">{d.hour.slice(0, 2)}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
