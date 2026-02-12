"use client"

import React from "react"

import { useState } from "react"
import { useStore } from "@/lib/store"
import type { Settings, DeliveryFeeMode } from "@/lib/types"

export function SettingsPage() {
  const settings = useStore((s) => s.settings)
  const updateSettings = useStore((s) => s.updateSettings)
  const addToast = useStore((s) => s.addToast)

  const [form, setForm] = useState<Settings>(JSON.parse(JSON.stringify(settings)))
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    await updateSettings(form)
    addToast("Settings saved")
    setSaving(false)
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 max-w-2xl">
      {/* Order Types */}
      <Section title="Order types">
        <div className="flex flex-col gap-3">
          <Toggle
            label="Delivery"
            description="Enable delivery orders"
            checked={form.typesEnabled.delivery}
            onChange={(v) => setForm({ ...form, typesEnabled: { ...form.typesEnabled, delivery: v } })}
          />
          <Toggle
            label="Pickup"
            description="Enable pickup orders"
            checked={form.typesEnabled.pickup}
            onChange={(v) => setForm({ ...form, typesEnabled: { ...form.typesEnabled, pickup: v } })}
          />
        </div>
      </Section>

      {/* Delivery Fees */}
      <Section title="Delivery fees">
        <div className="flex flex-col gap-4">
          <Field label="Fee mode">
            <select
              value={form.fees.mode}
              onChange={(e) => setForm({ ...form, fees: { ...form.fees, mode: e.target.value as DeliveryFeeMode } })}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="fixed">Fixed</option>
              <option value="per_km">Per km</option>
              <option value="tiered">Tiered</option>
            </select>
          </Field>

          {form.fees.mode === "fixed" && (
            <Field label="Fixed fee (BRL)">
              <input
                type="number"
                step="0.01"
                value={(form.fees.fixed?.amount || 0) / 100}
                onChange={(e) => setForm({ ...form, fees: { ...form.fees, fixed: { amount: Math.round(Number.parseFloat(e.target.value || "0") * 100), currency: "BRL" } } })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </Field>
          )}

          {form.fees.mode === "per_km" && (
            <Field label="Fee per km (BRL)">
              <input
                type="number"
                step="0.01"
                value={form.fees.perKm || 0}
                onChange={(e) => setForm({ ...form, fees: { ...form.fees, perKm: Number.parseFloat(e.target.value || "0") } })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </Field>
          )}

          {form.fees.mode === "tiered" && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-foreground">Tiers</p>
              {(form.fees.tiers || []).map((tier, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Up to</span>
                  <input
                    type="number"
                    value={tier.upToKm}
                    onChange={(e) => {
                      const tiers = [...(form.fees.tiers || [])]
                      tiers[i] = { ...tier, upToKm: Number.parseInt(e.target.value || "0") }
                      setForm({ ...form, fees: { ...form.fees, tiers } })
                    }}
                    className="w-16 rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground"
                  />
                  <span className="text-xs text-muted-foreground">km =</span>
                  <input
                    type="number"
                    step="0.01"
                    value={tier.fee.amount / 100}
                    onChange={(e) => {
                      const tiers = [...(form.fees.tiers || [])]
                      tiers[i] = { ...tier, fee: { amount: Math.round(Number.parseFloat(e.target.value || "0") * 100), currency: "BRL" } }
                      setForm({ ...form, fees: { ...form.fees, tiers } })
                    }}
                    className="w-20 rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground"
                  />
                  <button
                    onClick={() => {
                      const tiers = (form.fees.tiers || []).filter((_, j) => j !== i)
                      setForm({ ...form, fees: { ...form.fees, tiers } })
                    }}
                    className="rounded p-1 text-muted-foreground hover:text-destructive"
                  >
                    <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              ))}
              <button
                onClick={() => {
                  const tiers = [...(form.fees.tiers || []), { upToKm: 5, fee: { amount: 500, currency: "BRL" as const } }]
                  setForm({ ...form, fees: { ...form.fees, tiers } })
                }}
                className="self-start rounded-md bg-secondary px-3 py-1 text-xs text-secondary-foreground hover:opacity-80"
              >
                Add tier
              </button>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Minimum order (BRL)">
              <input
                type="number"
                step="0.01"
                value={(form.fees.minOrder?.amount || 0) / 100}
                onChange={(e) => setForm({ ...form, fees: { ...form.fees, minOrder: { amount: Math.round(Number.parseFloat(e.target.value || "0") * 100), currency: "BRL" } } })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </Field>
            <Field label="Free delivery above (BRL)">
              <input
                type="number"
                step="0.01"
                value={(form.fees.freeAbove?.amount || 0) / 100}
                onChange={(e) => setForm({ ...form, fees: { ...form.fees, freeAbove: { amount: Math.round(Number.parseFloat(e.target.value || "0") * 100), currency: "BRL" } } })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </Field>
          </div>
        </div>
      </Section>

      {/* Payments */}
      <Section title="Payment methods">
        <div className="flex flex-col gap-3">
          <Toggle label="PIX" checked={form.payments.pix} onChange={(v) => setForm({ ...form, payments: { ...form.payments, pix: v } })} />
          {form.payments.pix && (
            <Field label="PIX key">
              <input
                value={form.payments.pixKey || ""}
                onChange={(e) => setForm({ ...form, payments: { ...form.payments, pixKey: e.target.value } })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="email, phone, CPF or random key"
              />
              <div className="mt-2 flex items-center gap-3 rounded-md border border-border bg-muted p-3">
                <div className="flex size-16 items-center justify-center rounded bg-card border border-border">
                  <span className="text-[8px] text-muted-foreground">QR mock</span>
                </div>
                <p className="text-xs text-muted-foreground">QR Code will be generated from the PIX key (mock)</p>
              </div>
            </Field>
          )}
          <Toggle label="Card online" checked={form.payments.card_online} onChange={(v) => setForm({ ...form, payments: { ...form.payments, card_online: v } })} />
          <Toggle label="Cash" checked={form.payments.cash} onChange={(v) => setForm({ ...form, payments: { ...form.payments, cash: v } })} />
          <Toggle label="Card on delivery" checked={form.payments.card_on_delivery} onChange={(v) => setForm({ ...form, payments: { ...form.payments, card_on_delivery: v } })} />
          <Toggle label="Voucher" checked={form.payments.voucher} onChange={(v) => setForm({ ...form, payments: { ...form.payments, voucher: v } })} />
        </div>
      </Section>

      {/* Behavior */}
      <Section title="Behavior">
        <div className="flex flex-col gap-3">
          <Toggle label="Auto-accept orders" description="Automatically accept incoming orders" checked={form.behavior.autoAccept} onChange={(v) => setForm({ ...form, behavior: { ...form.behavior, autoAccept: v } })} />
          <Toggle label="Sound on new order" description="Play a notification sound" checked={form.behavior.soundOnNewOrder} onChange={(v) => setForm({ ...form, behavior: { ...form.behavior, soundOnNewOrder: v } })} />
          <Toggle label="Require phone" description="Require customer phone number" checked={form.behavior.requirePhone} onChange={(v) => setForm({ ...form, behavior: { ...form.behavior, requirePhone: v } })} />
        </div>
      </Section>

      {/* Notifications */}
      <Section title="Notifications">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Alert email">
            <input
              type="email"
              value={form.notifications.alertEmail || ""}
              onChange={(e) => setForm({ ...form, notifications: { ...form.notifications, alertEmail: e.target.value } })}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </Field>
          <Field label="Webhook URL (mock)">
            <input
              type="url"
              value={form.notifications.webhookUrl || ""}
              onChange={(e) => setForm({ ...form, notifications: { ...form.notifications, webhookUrl: e.target.value } })}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="https://..."
            />
          </Field>
        </div>
      </Section>

      {/* Save */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save settings"}
        </button>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <h2 className="mb-4 font-display text-base font-semibold text-card-foreground">{title}</h2>
      {children}
    </section>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
    </div>
  )
}

function Toggle({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-1">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          checked ? "bg-primary" : "bg-input"
        }`}
      >
        <span className={`inline-block size-3.5 rounded-full bg-background shadow transition-transform ${checked ? "translate-x-[18px]" : "translate-x-[3px]"}`} />
      </button>
    </div>
  )
}
