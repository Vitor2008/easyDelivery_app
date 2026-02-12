"use client"

import { useEffect, useState, useCallback } from "react"
import { useStore } from "@/lib/store"
import type { KPIs, Series } from "@/lib/types"
import { formatMoneyShort, formatMoney, formatDate } from "@/lib/formatters"
import { STATUS_LABELS, CHANNEL_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/types"

type Range = "today" | "7d" | "30d" | "custom"

export function ReportsPage() {
  const getKPIs = useStore((s) => s.getKPIs)
  const getSeries = useStore((s) => s.getSeries)
  const exportCSV = useStore((s) => s.exportCSV)
  const orders = useStore((s) => s.orders)
  const products = useStore((s) => s.products)

  const [range, setRange] = useState<Range>("7d")
  const [kpis, setKpis] = useState<KPIs | null>(null)
  const [series, setSeries] = useState<Series | null>(null)
  const [reportTab, setReportTab] = useState<"orders" | "products">("orders")

  const getRangeValues = useCallback(() => {
    const now = new Date()
    const ms = range === "today" ? 86400000 : range === "7d" ? 604800000 : 2592000000
    return { from: new Date(now.getTime() - ms).toISOString(), to: now.toISOString() }
  }, [range])

  const load = useCallback(async () => {
    const r = getRangeValues()
    const [k, s] = await Promise.all([getKPIs(r), getSeries(r)])
    setKpis(k)
    setSeries(s)
  }, [getKPIs, getSeries, getRangeValues])

  useEffect(() => { load() }, [load])

  const handleExport = (kind: "orders" | "products", format: "csv" | "json") => {
    if (format === "csv") {
      const blob = exportCSV(kind)
      downloadBlob(blob, `${kind}-report.csv`)
    } else {
      const data = kind === "orders" ? orders : products
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
      downloadBlob(blob, `${kind}-report.json`)
    }
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Range selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-foreground">Period:</span>
        {(["today", "7d", "30d"] as const).map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              range === r ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            {r === "today" ? "Today" : r === "7d" ? "7 days" : "30 days"}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <KPICard label="Revenue" value={kpis ? formatMoneyShort(kpis.revenue) : "--"} />
        <KPICard label="Orders" value={kpis ? String(kpis.orders) : "--"} />
        <KPICard label="Avg. ticket" value={kpis ? formatMoneyShort(kpis.avgTicket) : "--"} />
        <KPICard label="Cancel rate" value={kpis ? `${kpis.cancelRate}%` : "--"} alert={!!kpis && kpis.cancelRate > 10} />
        <KPICard label="Delivery %" value={kpis ? `${kpis.deliveryPct}%` : "--"} />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Revenue over time */}
        <div className="rounded-lg border border-border bg-card p-4">
          <h2 className="mb-3 font-display text-base font-semibold text-card-foreground">Revenue over time</h2>
          {series && <RevenueChart data={series.revenuePerDay} />}
        </div>

        {/* Orders by hour/day */}
        <div className="rounded-lg border border-border bg-card p-4">
          <h2 className="mb-3 font-display text-base font-semibold text-card-foreground">Orders by hour</h2>
          {series && <OrdersBarChart data={series.ordersPerHour} />}
        </div>

        {/* Top Products */}
        <div className="rounded-lg border border-border bg-card p-4 lg:col-span-2">
          <h2 className="mb-3 font-display text-base font-semibold text-card-foreground">Principais produtos</h2>
          {series && <TopProductsBars data={series.topProducts} />}
        </div>
      </div>

      {/* Data Tables */}
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1" role="tablist">
            {(["orders", "products"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={reportTab === t}
                onClick={() => setReportTab(t)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  reportTab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={() => handleExport(reportTab, "csv")} className="rounded-md bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:opacity-80">
              Export CSV
            </button>
            <button onClick={() => handleExport(reportTab, "json")} className="rounded-md bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:opacity-80">
              Export JSON
            </button>
          </div>
        </div>

        {reportTab === "orders" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Code</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Customer</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Type</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Channel</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Total</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Payment</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Created</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                    <td className="px-3 py-2 font-medium text-foreground">{o.code}</td>
                    <td className="px-3 py-2 text-foreground">{o.customer.name}</td>
                    <td className="px-3 py-2"><StatusBadge status={o.status} /></td>
                    <td className="px-3 py-2 capitalize text-muted-foreground">{o.type}</td>
                    <td className="px-3 py-2 text-muted-foreground">{CHANNEL_LABELS[o.channel]}</td>
                    <td className="px-3 py-2 text-right font-medium text-foreground">{formatMoney(o.amounts.total)}</td>
                    <td className="px-3 py-2 text-muted-foreground">{PAYMENT_METHOD_LABELS[o.paymentMethod]}</td>
                    <td className="px-3 py-2 text-muted-foreground">{formatDate(o.createdAtUTC)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Name</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">SKU</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Price</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                    <td className="px-3 py-2 font-medium text-foreground">{p.name}</td>
                    <td className="px-3 py-2 text-muted-foreground">{p.sku || "-"}</td>
                    <td className="px-3 py-2 text-right font-medium text-foreground">{formatMoney(p.price)}</td>
                    <td className="px-3 py-2">
                      <span className={`rounded-sm px-1.5 py-0.5 text-[10px] font-medium ${p.active ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}>
                        {p.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function KPICard({ label, value, alert }: { label: string; value: string; alert?: boolean }) {
  return (
    <div className={`rounded-lg border bg-card p-4 shadow-sm ${alert ? "border-destructive/50" : "border-border"}`}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={`mt-1 font-display text-2xl font-semibold ${alert ? "text-destructive" : "text-card-foreground"}`}>{value}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    NEW: "bg-chart-1/15 text-chart-1",
    ACCEPTED: "bg-chart-2/15 text-chart-2",
    PREPARING: "bg-chart-4/15 text-chart-4",
    READY_FOR_PICKUP: "bg-chart-3/15 text-chart-3",
    OUT_FOR_DELIVERY: "bg-chart-5/15 text-chart-5",
    DELIVERED: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
    CANCELED: "bg-destructive/15 text-destructive",
    RETURNED: "bg-muted text-muted-foreground",
  }
  return (
    <span className={`rounded-sm px-1.5 py-0.5 text-[10px] font-medium ${colors[status] || "bg-muted text-muted-foreground"}`}>
      {STATUS_LABELS[status as keyof typeof STATUS_LABELS] || status}
    </span>
  )
}

function RevenueChart({ data }: { data: { date: string; value: number }[] }) {
  if (data.length === 0) return <p className="py-8 text-center text-sm text-muted-foreground">No data</p>
  const maxVal = Math.max(...data.map((d) => d.value), 1)
  const width = 500
  const height = 160
  const padding = 30

  const points = data.map((d, i) => {
    const x = padding + (i / Math.max(data.length - 1, 1)) * (width - padding * 2)
    const y = height - padding - (d.value / maxVal) * (height - padding * 2)
    return { x, y, ...d }
  })

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")
  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" preserveAspectRatio="xMidYMid meet">
      <path d={areaD} className="fill-chart-1/10" />
      <path d={pathD} className="fill-none stroke-chart-1" strokeWidth={2} />
      {points.map((p) => (
        <circle key={p.date} cx={p.x} cy={p.y} r={3} className="fill-chart-1" />
      ))}
      {points.map((p, i) => (
        i % Math.max(1, Math.floor(points.length / 6)) === 0 ? (
          <text key={`l-${p.date}`} x={p.x} y={height - 8} textAnchor="middle" className="fill-muted-foreground text-[9px]">
            {p.date.slice(5)}
          </text>
        ) : null
      ))}
    </svg>
  )
}

function OrdersBarChart({ data }: { data: { hour: string; count: number }[] }) {
  if (data.length === 0) return <p className="py-8 text-center text-sm text-muted-foreground">No data</p>
  const maxCount = Math.max(...data.map((d) => d.count), 1)
  const chartHeight = 120
  const barWidth = Math.max(14, Math.floor(440 / Math.max(data.length, 1)) - 4)

  return (
    <svg viewBox={`0 0 ${Math.max(data.length * (barWidth + 4), 200)} ${chartHeight + 24}`} className="w-full" preserveAspectRatio="xMidYMid meet">
      {data.map((d, i) => {
        const h = (d.count / maxCount) * chartHeight
        const x = i * (barWidth + 4)
        return (
          <g key={d.hour}>
            <rect className="fill-chart-2" x={x} y={chartHeight - h} width={barWidth} height={h} rx={2} />
            <text x={x + barWidth / 2} y={chartHeight + 14} textAnchor="middle" className="fill-muted-foreground text-[9px]">{d.hour.slice(0, 2)}</text>
          </g>
        )
      })}
    </svg>
  )
}

function TopProductsBars({ data }: { data: { name: string; revenue: number; qty: number }[] }) {
  if (data.length === 0) return <p className="py-8 text-center text-sm text-muted-foreground">No data</p>
  const maxRev = Math.max(...data.map((d) => d.revenue))
  const chartColors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"]
  return (
    <div className="flex flex-col gap-2.5">
      {data.map((d, i) => (
        <div key={d.name} className="flex items-center gap-3">
          <span className="w-32 shrink-0 truncate text-xs text-card-foreground">{d.name}</span>
          <div className="relative flex-1 h-5 rounded-sm bg-muted overflow-hidden">
            <div
              className={`absolute inset-y-0 left-0 rounded-sm ${chartColors[i % chartColors.length]}`}
              style={{ width: `${(d.revenue / maxRev) * 100}%` }}
            />
          </div>
          <span className="w-16 shrink-0 text-right text-xs font-medium text-card-foreground">{d.qty} sold</span>
          <span className="w-20 shrink-0 text-right text-xs text-muted-foreground">{formatMoneyShort(d.revenue)}</span>
        </div>
      ))}
    </div>
  )
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
