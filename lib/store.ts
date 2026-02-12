"use client"

import { create } from "zustand"
import type {
  AuthUser, Category, Company, Courier, Order, OrderStatus,
  Product, Settings, KPIs, Series, Channel, PaymentStatus, OrderType,
} from "./types"
import {
  seedCategories, seedProducts, seedOrders, seedCouriers,
  seedCompany, seedSettings,
} from "./seeds"
import { uid, wait } from "./formatters"

interface StoreState {
  auth: AuthUser | null
  signin: (email: string, password: string) => Promise<AuthUser>
  signout: () => Promise<void>

  company: Company
  settings: Settings
  categories: Category[]
  products: Product[]
  orders: Order[]
  couriers: Record<string, Courier>

  toasts: { id: string; message: string; type: "success" | "error" | "info" }[]
  addToast: (message: string, type?: "success" | "error" | "info") => void
  removeToast: (id: string) => void

  listOrders: (filters?: Partial<{
    q: string; statuses: OrderStatus[]; type: OrderType;
    paymentStatus: PaymentStatus; channel: Channel; lastHours: number
  }>) => Promise<Order[]>
  getOrder: (id: string) => Promise<Order | undefined>

  mutateOrder: {
    accept: (id: string) => Promise<Order>
    startPrep: (id: string) => Promise<Order>
    markReady: (id: string) => Promise<Order>
    assignCourier: (id: string, courierId: string) => Promise<Order>
    outForDelivery: (id: string) => Promise<Order>
    deliver: (id: string) => Promise<Order>
    return: (id: string, note?: string) => Promise<Order>
    cancel: (id: string, reason?: string) => Promise<Order>
  }

  createCategory: (data: Pick<Category, "name">) => Promise<Category>
  updateCategory: (id: string, data: Partial<Category>) => Promise<Category>
  deleteCategory: (id: string) => Promise<void>
  reorderCategory: (id: string, direction: "up" | "down") => Promise<void>

  createProduct: (data: Omit<Product, "id">) => Promise<Product>
  updateProduct: (id: string, data: Partial<Product>) => Promise<Product>
  deleteProduct: (id: string) => Promise<void>

  updateCompany: (patch: Partial<Company>) => Promise<Company>
  updateSettings: (patch: Partial<Settings>) => Promise<Settings>

  getKPIs: (range: { from: string; to: string }) => Promise<KPIs>
  getSeries: (range: { from: string; to: string }) => Promise<Series>
  exportCSV: (kind: "orders" | "products", range?: { from: string; to: string }) => Blob

  pauseLive: boolean
  setPauseLive: (v: boolean) => void
  simulateIncomingOrders: () => void
}

function transitionOrder(order: Order, newStatus: OrderStatus, message?: string): Order {
  const now = new Date().toISOString()
  return {
    ...order,
    status: newStatus,
    updatedAtUTC: now,
    ...(newStatus === "ACCEPTED" ? { acceptedAtUTC: now } : {}),
    timeline: [
      ...order.timeline,
      { id: uid(), type: newStatus.toLowerCase(), at: now, message: message || `Status changed to ${newStatus}` },
    ],
  }
}

export const useStore = create<StoreState>((set, get) => ({
  auth: null,
  signin: async (email: string, _password: string) => {
    await wait()
    const user: AuthUser = { id: "usr-1", name: "Admin", email }
    set({ auth: user })
    return user
  },
  signout: async () => {
    await wait()
    set({ auth: null })
  },

  company: { ...seedCompany },
  settings: { ...seedSettings },
  categories: [...seedCategories],
  products: [...seedProducts],
  orders: [...seedOrders],
  couriers: { ...seedCouriers },

  toasts: [],
  addToast: (message, type = "success") => {
    const id = uid()
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }))
    setTimeout(() => get().removeToast(id), 4000)
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  listOrders: async (filters) => {
    await wait()
    let result = get().orders
    if (filters?.q) {
      const q = filters.q.toLowerCase()
      result = result.filter(
        (o) =>
          o.code.toLowerCase().includes(q) ||
          o.customer.name.toLowerCase().includes(q) ||
          (o.customer.phone?.includes(q) ?? false)
      )
    }
    if (filters?.statuses?.length) {
      result = result.filter((o) => filters.statuses!.includes(o.status))
    }
    if (filters?.type) {
      result = result.filter((o) => o.type === filters.type)
    }
    if (filters?.paymentStatus) {
      result = result.filter((o) => o.paymentStatus === filters.paymentStatus)
    }
    if (filters?.channel) {
      result = result.filter((o) => o.channel === filters.channel)
    }
    if (filters?.lastHours) {
      const cutoff = new Date(Date.now() - filters.lastHours * 3600000)
      result = result.filter((o) => new Date(o.createdAtUTC) >= cutoff)
    }
    return result
  },

  getOrder: async (id) => {
    await wait()
    return get().orders.find((o) => o.id === id)
  },

  mutateOrder: {
    accept: async (id) => {
      await wait()
      const order = get().orders.find((o) => o.id === id)
      if (!order) throw new Error("Order not found")
      const updated = transitionOrder(order, "ACCEPTED")
      set((s) => ({ orders: s.orders.map((o) => (o.id === id ? updated : o)) }))
      return updated
    },
    startPrep: async (id) => {
      await wait()
      const order = get().orders.find((o) => o.id === id)
      if (!order) throw new Error("Order not found")
      const updated = transitionOrder(order, "PREPARING")
      set((s) => ({ orders: s.orders.map((o) => (o.id === id ? updated : o)) }))
      return updated
    },
    markReady: async (id) => {
      await wait()
      const order = get().orders.find((o) => o.id === id)
      if (!order) throw new Error("Order not found")
      const updated = transitionOrder(order, "READY_FOR_PICKUP")
      set((s) => ({ orders: s.orders.map((o) => (o.id === id ? updated : o)) }))
      return updated
    },
    assignCourier: async (id, courierId) => {
      await wait()
      const order = get().orders.find((o) => o.id === id)
      if (!order) throw new Error("Order not found")
      const updated = { ...transitionOrder(order, order.status, "Courier assigned"), courierId }
      set((s) => ({ orders: s.orders.map((o) => (o.id === id ? updated : o)) }))
      return updated
    },
    outForDelivery: async (id) => {
      await wait()
      const order = get().orders.find((o) => o.id === id)
      if (!order) throw new Error("Order not found")
      const updated = transitionOrder(order, "OUT_FOR_DELIVERY")
      set((s) => ({ orders: s.orders.map((o) => (o.id === id ? updated : o)) }))
      return updated
    },
    deliver: async (id) => {
      await wait()
      const order = get().orders.find((o) => o.id === id)
      if (!order) throw new Error("Order not found")
      const updated = { ...transitionOrder(order, "DELIVERED"), paymentStatus: "captured" as const }
      set((s) => ({ orders: s.orders.map((o) => (o.id === id ? updated : o)) }))
      return updated
    },
    return: async (id, note) => {
      await wait()
      const order = get().orders.find((o) => o.id === id)
      if (!order) throw new Error("Order not found")
      const updated = transitionOrder(order, "RETURNED", note || "Order returned")
      set((s) => ({ orders: s.orders.map((o) => (o.id === id ? updated : o)) }))
      return updated
    },
    cancel: async (id, reason) => {
      await wait()
      const order = get().orders.find((o) => o.id === id)
      if (!order) throw new Error("Order not found")
      const updated = { ...transitionOrder(order, "CANCELED", reason || "Order canceled"), paymentStatus: "canceled" as const }
      set((s) => ({ orders: s.orders.map((o) => (o.id === id ? updated : o)) }))
      return updated
    },
  },

  createCategory: async (data) => {
    await wait()
    const cat: Category = { id: `cat-${uid()}`, name: data.name, position: get().categories.length, active: true }
    set((s) => ({ categories: [...s.categories, cat] }))
    return cat
  },
  updateCategory: async (id, data) => {
    await wait()
    let updated: Category | null = null
    set((s) => ({
      categories: s.categories.map((c) => {
        if (c.id === id) {
          updated = { ...c, ...data }
          return updated
        }
        return c
      }),
    }))
    if (!updated) throw new Error("Category not found")
    return updated
  },
  deleteCategory: async (id) => {
    await wait()
    set((s) => ({ categories: s.categories.filter((c) => c.id !== id) }))
  },
  reorderCategory: async (id, direction) => {
    await wait()
    set((s) => {
      const cats = [...s.categories].sort((a, b) => a.position - b.position)
      const idx = cats.findIndex((c) => c.id === id)
      if (idx < 0) return s
      const swapIdx = direction === "up" ? idx - 1 : idx + 1
      if (swapIdx < 0 || swapIdx >= cats.length) return s
      const temp = cats[idx].position
      cats[idx] = { ...cats[idx], position: cats[swapIdx].position }
      cats[swapIdx] = { ...cats[swapIdx], position: temp }
      return { categories: cats }
    })
  },

  createProduct: async (data) => {
    await wait()
    const prod: Product = { ...data, id: `p-${uid()}` }
    set((s) => ({ products: [...s.products, prod] }))
    return prod
  },
  updateProduct: async (id, data) => {
    await wait()
    let updated: Product | null = null
    set((s) => ({
      products: s.products.map((p) => {
        if (p.id === id) {
          updated = { ...p, ...data }
          return updated
        }
        return p
      }),
    }))
    if (!updated) throw new Error("Product not found")
    return updated
  },
  deleteProduct: async (id) => {
    await wait()
    set((s) => ({ products: s.products.filter((p) => p.id !== id) }))
  },

  updateCompany: async (patch) => {
    await wait()
    const updated = { ...get().company, ...patch }
    set({ company: updated })
    return updated
  },
  updateSettings: async (patch) => {
    await wait()
    const current = get().settings
    const updated: Settings = {
      ...current,
      ...patch,
      fees: patch.fees ? { ...current.fees, ...patch.fees } : current.fees,
      payments: patch.payments ? { ...current.payments, ...patch.payments } : current.payments,
      behavior: patch.behavior ? { ...current.behavior, ...patch.behavior } : current.behavior,
      notifications: patch.notifications ? { ...current.notifications, ...patch.notifications } : current.notifications,
      typesEnabled: patch.typesEnabled ? { ...current.typesEnabled, ...patch.typesEnabled } : current.typesEnabled,
    }
    set({ settings: updated })
    return updated
  },

  getKPIs: async () => {
    await wait()
    const orders = get().orders
    const delivered = orders.filter((o) => o.status === "DELIVERED")
    const canceled = orders.filter((o) => o.status === "CANCELED")
    const revenue = delivered.reduce((s, o) => s + o.amounts.total.amount, 0)
    const deliveryOrders = orders.filter((o) => o.type === "delivery")
    return {
      revenue,
      orders: orders.length,
      avgTicket: delivered.length > 0 ? Math.round(revenue / delivered.length) : 0,
      cancelRate: orders.length > 0 ? Math.round((canceled.length / orders.length) * 100) : 0,
      deliveryPct: orders.length > 0 ? Math.round((deliveryOrders.length / orders.length) * 100) : 0,
    }
  },

  getSeries: async () => {
    await wait()
    const orders = get().orders
    const products = get().products

    const days: Record<string, number> = {}
    const hours: Record<string, number> = {}
    const prodMap: Record<string, { qty: number; revenue: number }> = {}

    for (const o of orders) {
      const d = o.createdAtUTC.slice(0, 10)
      days[d] = (days[d] || 0) + o.amounts.total.amount
      const h = new Date(o.createdAtUTC).getHours().toString().padStart(2, "0") + ":00"
      hours[h] = (hours[h] || 0) + 1
      for (const it of o.items) {
        if (!prodMap[it.productId]) prodMap[it.productId] = { qty: 0, revenue: 0 }
        prodMap[it.productId].qty += it.quantity
        prodMap[it.productId].revenue += it.lineTotal.amount
      }
    }

    return {
      revenuePerDay: Object.entries(days).map(([date, value]) => ({ date, value })).sort((a, b) => a.date.localeCompare(b.date)),
      ordersPerHour: Object.entries(hours).map(([hour, count]) => ({ hour, count })).sort((a, b) => a.hour.localeCompare(b.hour)),
      topProducts: Object.entries(prodMap)
        .map(([productId, d]) => ({ productId, name: products.find((p) => p.id === productId)?.name || productId, ...d }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10),
    }
  },

  exportCSV: (kind) => {
    if (kind === "orders") {
      const rows = get().orders.map((o) =>
        [o.code, o.customer.name, o.status, o.type, o.channel, o.amounts.total.amount / 100, o.paymentMethod, o.paymentStatus, o.createdAtUTC].join(",")
      )
      return new Blob([["Code,Customer,Status,Type,Channel,Total,Payment,PayStatus,Created", ...rows].join("\n")], { type: "text/csv" })
    }
    const rows = get().products.map((p) =>
      [p.name, p.sku || "", p.price.amount / 100, p.categoryId, p.active].join(",")
    )
    return new Blob([["Name,SKU,Price,Category,Active", ...rows].join("\n")], { type: "text/csv" })
  },

  pauseLive: false,
  setPauseLive: (v) => set({ pauseLive: v }),
  simulateIncomingOrders: () => {
    if (get().pauseLive) return
    const prods = get().products
    const p = prods[Math.floor(Math.random() * prods.length)]
    const now = new Date().toISOString()
    const order: Order = {
      id: `ord-sim-${uid()}`,
      code: `#${Math.floor(2000 + Math.random() * 8000)}`,
      channel: "own_app",
      type: Math.random() > 0.5 ? "delivery" : "pickup",
      status: "NEW",
      items: [{ productId: p.id, name: p.name, quantity: 1 + Math.floor(Math.random() * 3), unitPrice: p.price, lineTotal: { amount: p.price.amount * (1 + Math.floor(Math.random() * 3)), currency: "BRL" } }],
      customer: { name: "New Customer", phone: "+55 11 90000-0000" },
      amounts: { subtotal: p.price, total: p.price, currency: "BRL" },
      paymentMethod: "pix",
      paymentStatus: "pending",
      createdAtUTC: now,
      updatedAtUTC: now,
      timeline: [{ id: uid(), type: "created", at: now, message: "Order created" }],
      sla: { prepTargetMin: 15, deliveryTargetMin: 30, warnThresholdPct: 80 },
    }
    set((s) => ({ orders: [order, ...s.orders] }))
    get().addToast(`New order ${order.code} received!`, "info")
  },
}))
