import type { Money } from './types'

export function formatMoney(m: Money): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: m.currency,
  }).format(m.amount / 100)
}

export function formatMoneyShort(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount / 100)
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
  })
}

export function minutesAgo(iso: string): number {
  return Math.round((Date.now() - new Date(iso).getTime()) / 60000)
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function wait(ms?: number): Promise<void> {
  const delay = ms ?? (250 + Math.random() * 250)
  return new Promise((r) => setTimeout(r, delay))
}
