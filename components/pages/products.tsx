"use client"

import React from "react"

import { useState } from "react"
import { useStore } from "@/lib/store"
import type { Product, ProductOption } from "@/lib/types"
import { formatMoney } from "@/lib/formatters"
import { uid } from "@/lib/formatters"

type ActiveTab = "categories" | "products"

export function ProductsPage() {
  const [tab, setTab] = useState<ActiveTab>("products")

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <div className="flex gap-1 border-b border-border" role="tablist">
        {(["products", "categories"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2 text-sm font-medium capitalize transition-colors ${
              tab === t ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "categories" ? <CategoriesTab /> : <ProductsTab />}
    </div>
  )
}

/* ============= CATEGORIES TAB ============= */
function CategoriesTab() {
  const categories = useStore((s) => s.categories)
  const createCategory = useStore((s) => s.createCategory)
  const updateCategory = useStore((s) => s.updateCategory)
  const deleteCategory = useStore((s) => s.deleteCategory)
  const reorderCategory = useStore((s) => s.reorderCategory)
  const addToast = useStore((s) => s.addToast)
  const [newName, setNewName] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")

  const sorted = [...categories].sort((a, b) => a.position - b.position)

  const handleCreate = async () => {
    if (!newName.trim()) return
    await createCategory({ name: newName.trim() })
    setNewName("")
    addToast("Category created")
  }

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return
    await updateCategory(id, { name: editName.trim() })
    setEditingId(null)
    addToast("Category updated")
  }

  const handleDelete = async (id: string) => {
    await deleteCategory(id)
    addToast("Category deleted")
  }

  return (
    <div className="flex flex-col gap-4 max-w-lg">
      <div className="flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name"
          className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onKeyDown={(e) => { if (e.key === "Enter") handleCreate() }}
        />
        <button onClick={handleCreate} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Add
        </button>
      </div>

      <div className="flex flex-col gap-1">
        {sorted.map((cat, i) => (
          <div key={cat.id} className="flex items-center gap-2 rounded-md border border-border bg-card p-3">
            {editingId === cat.id ? (
              <>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="flex-1 rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onKeyDown={(e) => { if (e.key === "Enter") handleUpdate(cat.id) }}
                  autoFocus
                />
                <button onClick={() => handleUpdate(cat.id)} className="rounded-md bg-primary px-2 py-1 text-xs text-primary-foreground">Save</button>
                <button onClick={() => setEditingId(null)} className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent">Cancel</button>
              </>
            ) : (
              <>
                <span className={`flex-1 text-sm ${cat.active ? "text-card-foreground" : "text-muted-foreground line-through"}`}>{cat.name}</span>
                <button onClick={() => reorderCategory(cat.id, "up")} disabled={i === 0} className="rounded p-1 text-muted-foreground hover:bg-accent disabled:opacity-30" aria-label="Move up">
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" /></svg>
                </button>
                <button onClick={() => reorderCategory(cat.id, "down")} disabled={i === sorted.length - 1} className="rounded p-1 text-muted-foreground hover:bg-accent disabled:opacity-30" aria-label="Move down">
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                </button>
                <button onClick={() => { setEditingId(cat.id); setEditName(cat.name) }} className="rounded p-1 text-muted-foreground hover:bg-accent" aria-label="Edit">
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
                <button onClick={() => handleDelete(cat.id)} className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" aria-label="Delete">
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ============= PRODUCTS TAB ============= */
function ProductsTab() {
  const products = useStore((s) => s.products)
  const categories = useStore((s) => s.categories)
  const createProduct = useStore((s) => s.createProduct)
  const updateProduct = useStore((s) => s.updateProduct)
  const deleteProduct = useStore((s) => s.deleteProduct)
  const addToast = useStore((s) => s.addToast)

  const [search, setSearch] = useState("")
  const [catFilter, setCatFilter] = useState("")
  const [editing, setEditing] = useState<Product | null>(null)
  const [showForm, setShowForm] = useState(false)

  const filtered = products.filter((p) => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false
    if (catFilter && p.categoryId !== catFilter) return false
    return true
  })

  const handleBulkToggle = async (active: boolean) => {
    for (const p of filtered) {
      await updateProduct(p.id, { active })
    }
    addToast(`${filtered.length} products ${active ? "enabled" : "disabled"}`)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <svg className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-md border border-input bg-background py-1.5 pl-8 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground"
        >
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button onClick={() => handleBulkToggle(true)} className="rounded-md bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:opacity-80">Enable all</button>
        <button onClick={() => handleBulkToggle(false)} className="rounded-md bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:opacity-80">Disable all</button>
        <button
          onClick={() => { setEditing(null); setShowForm(true) }}
          className="ml-auto rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground shadow hover:opacity-90"
        >
          Add product
        </button>
      </div>

      {/* Product Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((p) => (
          <div key={p.id} className={`rounded-lg border border-border bg-card p-4 transition-opacity ${!p.active ? "opacity-50" : ""}`}>
            <div className="mb-2 flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-card-foreground">{p.name}</p>
                <p className="text-xs text-muted-foreground">{categories.find((c) => c.id === p.categoryId)?.name}</p>
              </div>
              <span className={`rounded-sm px-1.5 py-0.5 text-[10px] font-medium ${p.active ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}>
                {p.active ? "Active" : "Inactive"}
              </span>
            </div>
            {p.description && <p className="mb-2 text-xs text-muted-foreground line-clamp-2">{p.description}</p>}
            <p className="text-lg font-semibold text-card-foreground">{formatMoney(p.price)}</p>
            {p.sku && <p className="text-xs text-muted-foreground mt-1">SKU: {p.sku}</p>}
            {p.tags && p.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {p.tags.map((tag) => (
                  <span key={tag} className="rounded-sm bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{tag}</span>
                ))}
              </div>
            )}
            <div className="mt-3 flex gap-2">
              <button onClick={() => { setEditing(p); setShowForm(true) }} className="rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground hover:opacity-80">Edit</button>
              <button onClick={async () => { await deleteProduct(p.id); addToast("Product deleted") }} className="rounded-md px-2.5 py-1 text-xs font-medium text-destructive hover:bg-destructive/10">Delete</button>
              <button onClick={async () => { await updateProduct(p.id, { active: !p.active }); addToast(p.active ? "Product disabled" : "Product enabled") }} className="ml-auto rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-accent">
                {p.active ? "Disable" : "Enable"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <ProductForm
          product={editing}
          categories={categories}
          onSave={async (data) => {
            if (editing) {
              await updateProduct(editing.id, data)
              addToast("Product updated")
            } else {
              await createProduct(data as Omit<Product, "id">)
              addToast("Product created")
            }
            setShowForm(false)
          }}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  )
}

/* ============= PRODUCT FORM MODAL ============= */
function ProductForm({
  product, categories, onSave, onClose,
}: {
  product: Product | null
  categories: { id: string; name: string }[]
  onSave: (data: Partial<Product>) => Promise<void>
  onClose: () => void
}) {
  const [name, setName] = useState(product?.name || "")
  const [categoryId, setCategoryId] = useState(product?.categoryId || categories[0]?.id || "")
  const [price, setPrice] = useState(product ? String(product.price.amount / 100) : "")
  const [sku, setSku] = useState(product?.sku || "")
  const [description, setDescription] = useState(product?.description || "")
  const [active, setActive] = useState(product?.active ?? true)
  const [tags, setTags] = useState(product?.tags?.join(", ") || "")
  const [options, setOptions] = useState<ProductOption[]>(product?.options || [])
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = (): boolean => {
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = "Name is required"
    if (!categoryId) errs.categoryId = "Category is required"
    const priceNum = Number.parseFloat(price)
    if (Number.isNaN(priceNum) || priceNum < 0) errs.price = "Valid price required"
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    await onSave({
      name: name.trim(),
      categoryId,
      price: { amount: Math.round(Number.parseFloat(price) * 100), currency: "BRL" },
      sku: sku.trim() || undefined,
      description: description.trim() || undefined,
      active,
      tags: tags ? tags.split(",").map((t) => t.trim()).filter(Boolean) : undefined,
      options: options.length > 0 ? options : undefined,
    })
    setSaving(false)
  }

  const addOption = () => {
    setOptions([...options, { id: uid(), name: "", priceDelta: { amount: 0, currency: "BRL" } }])
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-foreground/20" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" className="fixed inset-4 z-50 m-auto flex max-h-[90vh] max-w-lg flex-col rounded-lg border border-border bg-background shadow-lg overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="font-display text-lg font-semibold text-foreground">{product ? "Edit product" : "New product"}</h2>
          <button onClick={onClose} className="rounded-md p-1 hover:bg-accent" aria-label="Close">
            <svg className="size-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4">
          <div className="flex flex-col gap-4">
            <Field label="Name" error={errors.name}>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </Field>
            <Field label="Category" error={errors.categoryId}>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Price (BRL)" error={errors.price}>
              <input type="number" step="0.01" min="0" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </Field>
            <Field label="SKU">
              <input value={sku} onChange={(e) => setSku(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </Field>
            <Field label="Description">
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none" />
            </Field>
            <Field label="Tags (comma separated)">
              <input value={tags} onChange={(e) => setTags(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="popular, vegan" />
            </Field>

            {/* Image mock */}
            <Field label="Image">
              <div className="flex items-center justify-center rounded-md border-2 border-dashed border-input p-6">
                <div className="text-center">
                  <svg className="mx-auto size-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="mt-1 text-xs text-muted-foreground">Click or drag to upload (mock)</p>
                </div>
              </div>
            </Field>

            {/* Options */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">Options / Add-ons</span>
                <button type="button" onClick={addOption} className="rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground hover:opacity-80">Add option</button>
              </div>
              {options.map((opt, i) => (
                <div key={opt.id} className="mb-2 flex items-center gap-2">
                  <input
                    value={opt.name}
                    onChange={(e) => {
                      const updated = [...options]
                      updated[i] = { ...opt, name: e.target.value }
                      setOptions(updated)
                    }}
                    placeholder="Option name"
                    className="flex-1 rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={(opt.priceDelta?.amount || 0) / 100}
                    onChange={(e) => {
                      const updated = [...options]
                      updated[i] = { ...opt, priceDelta: { amount: Math.round(Number.parseFloat(e.target.value || "0") * 100), currency: "BRL" } }
                      setOptions(updated)
                    }}
                    placeholder="+R$"
                    className="w-20 rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <button type="button" onClick={() => setOptions(options.filter((_, j) => j !== i))} className="rounded p-1 text-muted-foreground hover:text-destructive">
                    <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" id="prod-active" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-4 rounded border-input accent-primary" />
              <label htmlFor="prod-active" className="text-sm text-foreground">Active</label>
            </div>
          </div>
        </form>
        <div className="flex justify-end gap-2 border-t border-border px-4 py-3">
          <button type="button" onClick={onClose} className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-accent">Cancel</button>
          <button onClick={handleSubmit} disabled={saving} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:opacity-90 disabled:opacity-50">
            {saving ? "Saving..." : product ? "Update" : "Create"}
          </button>
        </div>
      </div>
    </>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
