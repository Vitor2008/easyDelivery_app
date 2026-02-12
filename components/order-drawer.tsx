"use client"

import { useState, useEffect, useRef } from "react"
import type { Order } from "@/lib/types"
import { useStore } from "@/lib/store"
import { formatMoney, formatDate } from "@/lib/formatters"
import { CHANNEL_LABELS, PAYMENT_METHOD_LABELS, STATUS_LABELS } from "@/lib/types"

interface OrderDrawerProps {
  order: Order | null
  onClose: () => void
}

const tabs = ["Overview", "Items", "Payment", "Timeline", "Customer", "Courier", "Raw JSON"] as const
type Tab = typeof tabs[number]

export function OrderDrawer({ order, onClose }: OrderDrawerProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Overview")
  const drawerRef = useRef<HTMLDivElement>(null)
  const couriers = useStore((s) => s.couriers)

  useEffect(() => {
    if (!order) return
    setActiveTab("Overview")

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleKey)
    drawerRef.current?.focus()
    return () => document.removeEventListener("keydown", handleKey)
  }, [order, onClose])

  if (!order) return null

  const courier = order.courierId ? couriers[order.courierId] : null

  return (
    <>
      <div className="fixed inset-0 z-40 bg-foreground/20" onClick={onClose} aria-hidden="true" />
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Order ${order.code} details`}
        tabIndex={-1}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col bg-background border-l border-border shadow-lg animate-in slide-in-from-right duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">{order.code}</h2>
            <p className="text-xs text-muted-foreground">{STATUS_LABELS[order.status]} &middot; {CHANNEL_LABELS[order.channel]}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 hover:bg-accent"
            aria-label="Close drawer"
          >
            <svg className="size-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-0 overflow-x-auto border-b border-border px-4" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                activeTab === tab
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === "Overview" && (
            <div className="flex flex-col gap-4">
              <InfoRow label="Code" value={order.code} />
              <InfoRow label="Status" value={STATUS_LABELS[order.status]} />
              <InfoRow label="Type" value={order.type === "delivery" ? "Delivery" : "Pickup"} />
              <InfoRow label="Channel" value={CHANNEL_LABELS[order.channel]} />
              <InfoRow label="Total" value={formatMoney(order.amounts.total)} />
              <InfoRow label="Created" value={formatDate(order.createdAtUTC)} />
              {order.acceptedAtUTC && <InfoRow label="Accepted" value={formatDate(order.acceptedAtUTC)} />}
              <InfoRow label="SLA prep target" value={`${order.sla.prepTargetMin} min`} />
              {order.sla.deliveryTargetMin && <InfoRow label="SLA delivery target" value={`${order.sla.deliveryTargetMin} min`} />}
            </div>
          )}

          {activeTab === "Items" && (
            <div className="flex flex-col gap-3">
              {order.items.map((item, i) => (
                <div key={i} className="rounded-md border border-border p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{item.quantity}x {item.name}</span>
                    <span className="text-sm font-semibold text-foreground">{formatMoney(item.lineTotal)}</span>
                  </div>
                  {item.options?.map((opt) => (
                    <p key={opt.id} className="text-xs text-muted-foreground mt-1">+ {opt.name} {opt.priceDelta ? formatMoney(opt.priceDelta) : ""}</p>
                  ))}
                  {item.notes && <p className="text-xs text-muted-foreground mt-1 italic">{item.notes}</p>}
                </div>
              ))}
              <div className="border-t border-border pt-3">
                <InfoRow label="Subtotal" value={formatMoney(order.amounts.subtotal)} />
                {order.amounts.deliveryFee && <InfoRow label="Delivery fee" value={formatMoney(order.amounts.deliveryFee)} />}
                {order.amounts.discount && <InfoRow label="Discount" value={`-${formatMoney(order.amounts.discount)}`} />}
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">Total</span>
                  <span className="text-sm font-semibold text-foreground">{formatMoney(order.amounts.total)}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Payment" && (
            <div className="flex flex-col gap-4">
              <InfoRow label="Method" value={PAYMENT_METHOD_LABELS[order.paymentMethod]} />
              <InfoRow label="Status" value={order.paymentStatus} />
              <InfoRow label="Total" value={formatMoney(order.amounts.total)} />
            </div>
          )}

          {activeTab === "Timeline" && (
            <div className="flex flex-col gap-0">
              {order.timeline.map((event, i) => (
                <div key={event.id} className="flex gap-3 pb-4">
                  <div className="flex flex-col items-center">
                    <div className="mt-1 size-2 rounded-full bg-chart-1" />
                    {i < order.timeline.length - 1 && <div className="flex-1 w-px bg-border mt-1" />}
                  </div>
                  <div>
                    <p className="text-sm text-foreground">{event.message || event.type}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(event.at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "Customer" && (
            <div className="flex flex-col gap-4">
              <InfoRow label="Name" value={order.customer.name} />
              {order.customer.phone && <InfoRow label="Phone" value={order.customer.phone} />}
              {order.customer.email && <InfoRow label="Email" value={order.customer.email} />}
              {order.customer.address && (
                <>
                  <InfoRow label="Address" value={order.customer.address.line1 + (order.customer.address.number ? `, ${order.customer.address.number}` : "")} />
                  {order.customer.address.district && <InfoRow label="District" value={order.customer.address.district} />}
                  {order.customer.address.city && <InfoRow label="City" value={`${order.customer.address.city}, ${order.customer.address.state || ""}`} />}
                </>
              )}
            </div>
          )}

          {activeTab === "Courier" && (
            <div className="flex flex-col gap-4">
              {courier ? (
                <>
                  <InfoRow label="Name" value={courier.name} />
                  {courier.vehicle && <InfoRow label="Vehicle" value={courier.vehicle} />}
                  {courier.phone && <InfoRow label="Phone" value={courier.phone} />}
                  {courier.rating && <InfoRow label="Rating" value={`${courier.rating} / 5`} />}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No courier assigned</p>
              )}
            </div>
          )}

          {activeTab === "Raw JSON" && (
            <pre className="overflow-auto rounded-md bg-muted p-3 text-xs text-muted-foreground">
              {typeof order.rawProviderJSON === "string" ? order.rawProviderJSON : JSON.stringify(order.rawProviderJSON, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  )
}
