"use client"

import React from "react"

import type { Order, OrderStatus } from "@/lib/types"
import { formatMoney, minutesAgo } from "@/lib/formatters"
import { CHANNEL_LABELS, PAYMENT_METHOD_LABELS, STATUS_LABELS } from "@/lib/types"

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  NEW: "ACCEPTED",
  ACCEPTED: "PREPARING",
  PREPARING: "READY_FOR_PICKUP",
  READY_FOR_PICKUP: "OUT_FOR_DELIVERY",
  OUT_FOR_DELIVERY: "DELIVERED",
}

interface OrderCardProps {
  order: Order
  onSelect: (order: Order) => void
  onMove?: (orderId: string, newStatus: OrderStatus) => void
  onDragStart?: (e: React.PointerEvent, orderId: string) => void
}

export function OrderCard({ order, onSelect, onMove }: OrderCardProps) {
  const elapsed = minutesAgo(order.createdAtUTC)
  const target = order.sla.prepTargetMin + (order.sla.deliveryTargetMin || 0)
  const progress = Math.min((elapsed / target) * 100, 100)
  const threshold = order.sla.warnThresholdPct || 80

  const slaColor = progress >= 100 ? "bg-rose-500" : progress >= threshold ? "bg-amber-500" : "bg-emerald-500"
  const slaTextColor = progress >= 100 ? "text-rose-600" : progress >= threshold ? "text-amber-600" : "text-emerald-600"

  const nextStatus = NEXT_STATUS[order.status]

  return (
    <div
      className="group cursor-pointer rounded-md border border-border bg-card p-3 shadow-sm transition-shadow hover:shadow-md"
      onClick={() => onSelect(order)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter") onSelect(order) }}
      aria-label={`Order ${order.code}, ${order.customer.name}, ${formatMoney(order.amounts.total)}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-card-foreground">{order.code}</span>
        <span className="rounded-sm bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground">
          {order.type === "delivery" ? "Delivery" : "Pickup"}
        </span>
      </div>

      {/* Customer */}
      <p className="mt-1 truncate text-xs text-muted-foreground">{order.customer.name}</p>

      {/* Meta row */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
          {CHANNEL_LABELS[order.channel]}
        </span>
        <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
          {PAYMENT_METHOD_LABELS[order.paymentMethod]}
        </span>
        <span className={`rounded-sm px-1.5 py-0.5 text-[10px] font-medium ${
          order.paymentStatus === "captured" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
            : order.paymentStatus === "pending" ? "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300"
            : "bg-muted text-muted-foreground"
        }`}>
          {order.paymentStatus}
        </span>
      </div>

      {/* Amount */}
      <p className="mt-2 text-sm font-semibold text-card-foreground">{formatMoney(order.amounts.total)}</p>

      {/* SLA Progress */}
      {order.status !== "DELIVERED" && order.status !== "CANCELED" && order.status !== "RETURNED" && (
        <div className="mt-2">
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-medium ${slaTextColor}`}>{elapsed} min</span>
            <span className="text-[10px] text-muted-foreground">{target} min target</span>
          </div>
          <div className="mt-0.5 h-1 rounded-full bg-muted">
            <div className={`h-full rounded-full transition-all ${slaColor}`} style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* Accessible move action */}
      {nextStatus && onMove && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onMove(order.id, nextStatus)
          }}
          className="mt-2 w-full rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Move to ${STATUS_LABELS[nextStatus]}`}
        >
          Move to {STATUS_LABELS[nextStatus]}
        </button>
      )}
    </div>
  )
}
