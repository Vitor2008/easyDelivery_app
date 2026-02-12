"use client"

import React from "react"

import { useState } from "react"
import { useStore } from "@/lib/store"
import type { Company, DayKey } from "@/lib/types"

const DAYS: { key: DayKey; label: string }[] = [
  { key: "mon", label: "Monday" },
  { key: "tue", label: "Tuesday" },
  { key: "wed", label: "Wednesday" },
  { key: "thu", label: "Thursday" },
  { key: "fri", label: "Friday" },
  { key: "sat", label: "Saturday" },
  { key: "sun", label: "Sunday" },
]

export function CompanyPage() {
  const company = useStore((s) => s.company)
  const updateCompany = useStore((s) => s.updateCompany)
  const addToast = useStore((s) => s.addToast)

  const [form, setForm] = useState<Company>({ ...company })
  const [saving, setSaving] = useState(false)

  const update = (patch: Partial<Company>) => setForm((f) => ({ ...f, ...patch }))

  const handleSave = async () => {
    setSaving(true)
    await updateCompany(form)
    addToast("Company profile saved")
    setSaving(false)
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 max-w-2xl">
      {/* General Info */}
      <Section title="Business information">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <input value={form.name} onChange={(e) => update({ name: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <Field label="Legal name">
            <input value={form.legalName || ""} onChange={(e) => update({ legalName: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <Field label="CNPJ">
            <input value={form.document || ""} onChange={(e) => update({ document: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="00.000.000/0001-00" />
          </Field>
          <Field label="Phone">
            <input value={form.phone || ""} onChange={(e) => update({ phone: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <Field label="WhatsApp">
            <input value={form.whatsapp || ""} onChange={(e) => update({ whatsapp: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <Field label="Email">
            <input type="email" value={form.email || ""} onChange={(e) => update({ email: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
        </div>
      </Section>

      {/* Address */}
      <Section title="Address">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Street">
            <input value={form.address?.line1 || ""} onChange={(e) => update({ address: { ...form.address, line1: e.target.value } })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <Field label="Number">
            <input value={form.address?.number || ""} onChange={(e) => update({ address: { ...(form.address || { line1: "" }), number: e.target.value } })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <Field label="District">
            <input value={form.address?.district || ""} onChange={(e) => update({ address: { ...(form.address || { line1: "" }), district: e.target.value } })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <Field label="City">
            <input value={form.address?.city || ""} onChange={(e) => update({ address: { ...(form.address || { line1: "" }), city: e.target.value } })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <Field label="State">
            <input value={form.address?.state || ""} onChange={(e) => update({ address: { ...(form.address || { line1: "" }), state: e.target.value } })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <Field label="CEP">
            <input value={form.address?.postalCode || ""} onChange={(e) => update({ address: { ...(form.address || { line1: "" }), postalCode: e.target.value } })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Reference">
              <input value={form.address?.reference || ""} onChange={(e) => update({ address: { ...(form.address || { line1: "" }), reference: e.target.value } })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </Field>
          </div>
        </div>
      </Section>

      {/* Branding */}
      <Section title="Branding">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Logo">
            <div className="flex items-center justify-center rounded-md border-2 border-dashed border-input p-6">
              <div className="text-center">
                <svg className="mx-auto size-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="mt-1 text-xs text-muted-foreground">Upload logo (mock)</p>
              </div>
            </div>
          </Field>
          <Field label="Primary color">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded-md border border-input bg-primary" />
              <input value={form.primaryColor || ""} readOnly className="w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-muted-foreground cursor-not-allowed" />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Themed globally via CSS tokens</p>
          </Field>
        </div>
      </Section>

      {/* Operating Hours */}
      <Section title="Operating hours">
        <div className="flex flex-col gap-2">
          {DAYS.map(({ key, label }) => {
            const dayData = form.hours?.[key] || { open: "11:00", close: "23:00" }
            return (
              <div key={key} className="flex items-center gap-3 rounded-md border border-border bg-card p-2.5">
                <span className="w-24 text-sm font-medium text-card-foreground">{label}</span>
                <input
                  type="checkbox"
                  checked={!dayData.closed}
                  onChange={(e) => {
                    const hours = { ...form.hours } as NonNullable<Company["hours"]>
                    hours[key] = { ...dayData, closed: !e.target.checked }
                    update({ hours })
                  }}
                  className="size-4 rounded border-input accent-primary"
                />
                {!dayData.closed ? (
                  <>
                    <input
                      type="time"
                      value={dayData.open}
                      onChange={(e) => {
                        const hours = { ...form.hours } as NonNullable<Company["hours"]>
                        hours[key] = { ...dayData, open: e.target.value }
                        update({ hours })
                      }}
                      className="rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground"
                    />
                    <span className="text-xs text-muted-foreground">to</span>
                    <input
                      type="time"
                      value={dayData.close}
                      onChange={(e) => {
                        const hours = { ...form.hours } as NonNullable<Company["hours"]>
                        hours[key] = { ...dayData, close: e.target.value }
                        update({ hours })
                      }}
                      className="rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground"
                    />
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">Closed</span>
                )}
              </div>
            )
          })}
        </div>
      </Section>

      {/* Pickup Instructions */}
      <Section title="Pickup instructions">
        <textarea
          value={form.pickupInstructions || ""}
          onChange={(e) => update({ pickupInstructions: e.target.value })}
          rows={3}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
          placeholder="Enter pickup instructions for customers..."
        />
      </Section>

      {/* Save */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save changes"}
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
