"use client"

import React from "react"

import { useState, useEffect, useCallback, useRef } from "react"
import { useStore } from "@/lib/store"
import type { Order, OrderStatus, OrderType, Channel, PaymentStatus } from "@/lib/types"
import { STATUS_LABELS } from "@/lib/types"
import { OrderCard } from "@/components/order-card"
import { OrderDrawer } from "@/components/order-drawer"

const KANBAN_COLUMNS: OrderStatus[] = [
  "NEW", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELED",
]

const COLUMN_COLORS: Record<OrderStatus, string> = {
  NEW: "bg-chart-1",
  ACCEPTED: "bg-chart-2",
  PREPARING: "bg-chart-4",
  READY_FOR_PICKUP: "bg-chart-3",
  OUT_FOR_DELIVERY: "bg-chart-5",
  DELIVERED: "bg-emerald-500",
  RETURNED: "bg-muted-foreground",
  CANCELED: "bg-destructive",
}

export function OrdersPage() {
  const orders = useStore((s) => s.orders)
  const mutateOrder = useStore((s) => s.mutateOrder)
  const addToast = useStore((s) => s.addToast)
  const pauseLive = useStore((s) => s.pauseLive)
  const setPauseLive = useStore((s) => s.setPauseLive)
  const simulateIncomingOrders = useStore((s) => s.simulateIncomingOrders)

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState<OrderStatus[]>([])
  const [filterType, setFilterType] = useState<OrderType | "">("")
  const [filterChannel, setFilterChannel] = useState<Channel | "">("")
  const [filterPayment, setFilterPayment] = useState<PaymentStatus | "">("")
  const [dragId, setDragId] = useState<string | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      simulateIncomingOrders()
    }, 15000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [simulateIncomingOrders])

  const filteredOrders = orders.filter((o) => {
    if (search) {
      const q = search.toLowerCase()
      if (!o.code.toLowerCase().includes(q) && !o.customer.name.toLowerCase().includes(q) && !(o.customer.phone?.includes(q))) return false
    }
    if (filterStatus.length && !filterStatus.includes(o.status)) return false
    if (filterType && o.type !== filterType) return false
    if (filterChannel && o.channel !== filterChannel) return false
    if (filterPayment && o.paymentStatus !== filterPayment) return false
    return true
  })

  const moveOrder = useCallback(async (orderId: string, newStatus: OrderStatus) => {
    try {
      const actions: Record<string, () => Promise<Order>> = {
        ACCEPTED: () => mutateOrder.accept(orderId),
        PREPARING: () => mutateOrder.startPrep(orderId),
        READY_FOR_PICKUP: () => mutateOrder.markReady(orderId),
        OUT_FOR_DELIVERY: () => mutateOrder.outForDelivery(orderId),
        DELIVERED: () => mutateOrder.deliver(orderId),
        CANCELED: () => mutateOrder.cancel(orderId),
        RETURNED: () => mutateOrder.return(orderId),
      }
      if (actions[newStatus]) {
        await actions[newStatus]()
        addToast(`Order moved to ${STATUS_LABELS[newStatus]}`)
      }
    } catch {
      addToast("Failed to move order", "error")
    }
  }, [mutateOrder, addToast])

  const handleDragStart = (e: React.PointerEvent, orderId: string) => {
    e.preventDefault()
    setDragId(orderId)
  }

  const handleDrop = (status: OrderStatus) => {
    if (dragId) {
      moveOrder(dragId, status)
      setDragId(null)
    }
  }

  const toggleStatusFilter = (s: OrderStatus) => {
    setFilterStatus((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-background p-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <svg className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search code, name, phone..."
            className="w-full rounded-md border border-input bg-background py-1.5 pl-8 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {KANBAN_COLUMNS.map((s) => (
            <button
              key={s}
              onClick={() => toggleStatusFilter(s)}
              className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                filterStatus.includes(s)
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              }`}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as OrderType | "")}
          className="rounded-md border border-input bg-background px-2 py-1.5 text-xs text-foreground"
        >
          <option value="">All types</option>
          <option value="delivery">Delivery</option>
          <option value="pickup">Pickup</option>
        </select>

        <select
          value={filterChannel}
          onChange={(e) => setFilterChannel(e.target.value as Channel | "")}
          className="rounded-md border border-input bg-background px-2 py-1.5 text-xs text-foreground"
        >
          <option value="">All channels</option>
          <option value="own_app">App</option>
          <option value="website">Website</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="phone">Phone</option>
          <option value="marketplace">Marketplace</option>
        </select>

        <select
          value={filterPayment}
          onChange={(e) => setFilterPayment(e.target.value as PaymentStatus | "")}
          className="rounded-md border border-input bg-background px-2 py-1.5 text-xs text-foreground"
        >
          <option value="">All payments</option>
          <option value="pending">Pending</option>
          <option value="captured">Captured</option>
          <option value="authorized">Authorized</option>
        </select>

        <button
          onClick={() => setPauseLive(!pauseLive)}
          className={`ml-auto flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
            pauseLive
              ? "bg-destructive text-destructive-foreground"
              : "bg-secondary text-secondary-foreground"
          }`}
        >
          <div className={`size-2 rounded-full ${pauseLive ? "bg-destructive-foreground/60" : "bg-emerald-500 animate-pulse"}`} />
          {pauseLive ? "Paused" : "Live"}
        </button>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto p-3">
        <div className="flex gap-3" style={{ minWidth: `${KANBAN_COLUMNS.length * 260}px` }}>
          {KANBAN_COLUMNS.map((status) => {
            const columnOrders = filteredOrders.filter((o) => o.status === status)
            return (
              <div
                key={status}
                className={`flex w-60 shrink-0 flex-col rounded-lg border bg-muted/30 ${
                  dragId ? "border-primary/30" : "border-border"
                }`}
                onPointerUp={() => handleDrop(status)}
              >
                <div className="flex items-center gap-2 border-b border-border p-3">
                  <div className={`size-2 rounded-full ${COLUMN_COLORS[status]}`} />
                  <span className="text-xs font-semibold text-foreground">{STATUS_LABELS[status]}</span>
                  <span className="ml-auto rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {columnOrders.length}
                  </span>
                </div>
                <div className="flex flex-col gap-2 overflow-y-auto p-2" style={{ maxHeight: "calc(100vh - 220px)" }}>
                  {columnOrders.map((order) => (
                    <div
                      key={order.id}
                      onPointerDown={(e) => handleDragStart(e, order.id)}
                      className={dragId === order.id ? "opacity-50" : ""}
                    >
                      <OrderCard
                        order={order}
                        onSelect={setSelectedOrder}
                        onMove={moveOrder}
                      />
                    </div>
                  ))}
                  {columnOrders.length === 0 && (
                    <p className="py-8 text-center text-xs text-muted-foreground">No orders</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <OrderDrawer order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  )
}
