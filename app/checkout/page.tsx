'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from '@tanstack/react-form'
import { useCartStore } from '@/app/store/cartStore'
import api from '@/app/lib/api'
import { formatPrice } from '@/app/lib/utils'
import { MapPin, CreditCard, CheckCircle, ChevronRight, Loader2 } from 'lucide-react'

// --- Types ---
interface ShippingAddress {
  fullName: string
  phone: string
  address: string
  city: string
  wilaya: string
  postalCode: string  // ✅ requis par le backend
}

type PaymentMethod = 'cash_on_delivery' | 'credit_card' | 'bank_transfer' // ✅ valeurs exactes du backend

interface OrderPayload {
  shippingAddress: ShippingAddress
  paymentMethod: PaymentMethod
  notes?: string
}

// --- API ---
async function createOrder(payload: OrderPayload) {
  const { data } = await api.post('/orders', payload)
  return data
}

// --- Payment options ---
const paymentOptions: { value: PaymentMethod; label: string; desc: string }[] = [
  { value: 'cash_on_delivery', label: 'Paiement à la livraison', desc: 'Payez en espèces à la réception' },
  { value: 'bank_transfer', label: 'Virement bancaire / CCP', desc: 'Virement via compte CCP ou bancaire' },
  { value: 'credit_card', label: 'Carte bancaire', desc: 'Visa / Mastercard' },
]

export default function CheckoutPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { cart } = useCartStore()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash_on_delivery')
  const [orderSuccess, setOrderSuccess] = useState(false)

  const total = cart?.items.reduce((sum, item) => sum + item.priceAtTime * item.quantity, 0) ?? 0
  const shipping = total >= 10000 ? 0 : 500
  const tax = Math.round(total * 0.19)
  const grandTotal = total + shipping + tax

  const mutation = useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      setOrderSuccess(true)
      setTimeout(() => router.push('/orders'), 2500)
    },
  })

  const form = useForm({
    defaultValues: {
      fullName: '',
      phone: '',
      address: '',
      city: '',
      wilaya: '',
      postalCode: '',  // ✅ ajouté
      notes: '',
    },
    onSubmit: async ({ value }) => {
      mutation.mutate({
        shippingAddress: {
          fullName: value.fullName,
          phone: value.phone,
          address: value.address,
          city: value.city,
          wilaya: value.wilaya,
          postalCode: value.postalCode,
        },
        paymentMethod,
        notes: value.notes || undefined,
      })
    },
  })

  // --- Panier vide ---
  if (!cart || cart.items.length === 0) {
    return (
      <div style={styles.emptyContainer}>
        <p style={styles.emptyText}>Votre panier est vide.</p>
        <button style={styles.backBtn} onClick={() => router.push('/products')}>
          Voir les produits
        </button>
      </div>
    )
  }

  // --- Succès ---
  if (orderSuccess) {
    return (
      <div style={styles.successContainer}>
        <CheckCircle size={56} color="#10b981" />
        <h2 style={styles.successTitle}>Commande confirmée !</h2>
        <p style={styles.successText}>Vous allez être redirigé vers vos commandes...</p>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Finaliser la commande</h1>

      <div style={styles.grid}>
        {/* ── Formulaire gauche ── */}
        <div style={styles.left}>
          <div style={styles.section}>
            <div style={styles.sectionHeader}>
              <MapPin size={18} color="#38bdf8" />
              <h2 style={styles.sectionTitle}>Adresse de livraison</h2>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit() }}>
              <div style={styles.formGrid}>

                <form.Field name="fullName">
                  {(f) => (
                    <div style={styles.fieldFull}>
                      <label style={styles.label}>Nom complet *</label>
                      <input value={f.state.value} onChange={(e) => f.handleChange(e.target.value)}
                        placeholder="Ex: Yacine Benali" style={styles.input} required />
                    </div>
                  )}
                </form.Field>

                <form.Field name="phone">
                  {(f) => (
                    <div style={styles.fieldHalf}>
                      <label style={styles.label}>Téléphone *</label>
                      <input value={f.state.value} onChange={(e) => f.handleChange(e.target.value)}
                        placeholder="Ex: 0555 123 456" style={styles.input} required />
                    </div>
                  )}
                </form.Field>

                <form.Field name="postalCode">
                  {(f) => (
                    <div style={styles.fieldHalf}>
                      <label style={styles.label}>Code postal *</label>
                      <input value={f.state.value} onChange={(e) => f.handleChange(e.target.value)}
                        placeholder="Ex: 16000" style={styles.input} required />
                    </div>
                  )}
                </form.Field>

                <form.Field name="address">
                  {(f) => (
                    <div style={styles.fieldFull}>
                      <label style={styles.label}>Adresse *</label>
                      <input value={f.state.value} onChange={(e) => f.handleChange(e.target.value)}
                        placeholder="Rue, numéro, quartier..." style={styles.input} required />
                    </div>
                  )}
                </form.Field>

                <form.Field name="city">
                  {(f) => (
                    <div style={styles.fieldHalf}>
                      <label style={styles.label}>Ville *</label>
                      <input value={f.state.value} onChange={(e) => f.handleChange(e.target.value)}
                        placeholder="Ex: Alger" style={styles.input} required />
                    </div>
                  )}
                </form.Field>

                <form.Field name="wilaya">
                  {(f) => (
                    <div style={styles.fieldHalf}>
                      <label style={styles.label}>Wilaya *</label>
                      <input value={f.state.value} onChange={(e) => f.handleChange(e.target.value)}
                        placeholder="Ex: Alger" style={styles.input} required />
                    </div>
                  )}
                </form.Field>

                <form.Field name="notes">
                  {(f) => (
                    <div style={styles.fieldFull}>
                      <label style={styles.label}>Notes (optionnel)</label>
                      <textarea value={f.state.value} onChange={(e) => f.handleChange(e.target.value)}
                        placeholder="Instructions spéciales pour la livraison..."
                        style={{ ...styles.input, height: "80px", resize: "none" }} />
                    </div>
                  )}
                </form.Field>
              </div>

              {/* Paiement */}
              <div style={{ marginTop: "1.5rem" }}>
                <div style={styles.sectionHeader}>
                  <CreditCard size={18} color="#38bdf8" />
                  <h2 style={styles.sectionTitle}>Mode de paiement</h2>
                </div>
                <div style={styles.paymentGrid}>
                  {paymentOptions.map((opt) => (
                    <button key={opt.value} type="button"
                      onClick={() => setPaymentMethod(opt.value)}
                      style={{ ...styles.paymentOption, ...(paymentMethod === opt.value ? styles.paymentOptionActive : {}) }}>
                      <span style={styles.paymentLabel}>{opt.label}</span>
                      <span style={styles.paymentDesc}>{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Erreur */}
              {mutation.isError && (
                <div style={styles.errorBox}>
                  {(mutation.error as any)?.response?.data?.message ?? (mutation.error as Error)?.message ?? "Une erreur est survenue."}
                </div>
              )}

              <button type="submit" style={styles.submitBtn} disabled={mutation.isPending}>
                {mutation.isPending
                  ? <><Loader2 size={16} /> Traitement...</>
                  : <>Confirmer la commande <ChevronRight size={16} /></>}
              </button>
            </form>
          </div>
        </div>

        {/* ── Résumé droite ── */}
        <div style={styles.right}>
          <div style={styles.summary}>
            <h2 style={styles.sectionTitle}>Résumé</h2>
            <div style={styles.itemsList}>
              {cart.items.map((item) => (
                <div key={item.product._id} style={styles.itemRow}>
                  <span style={styles.itemName}>
                    {item.product.name}
                    <span style={styles.itemQty}> × {item.quantity}</span>
                  </span>
                  <span style={styles.itemPrice}>{formatPrice(item.priceAtTime * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div style={styles.divider} />
            <div style={styles.totalsGrid}>
              <div style={styles.totalRow}>
                <span style={styles.totalLabel}>Sous-total</span>
                <span style={styles.totalValue}>{formatPrice(total)}</span>
              </div>
              <div style={styles.totalRow}>
                <span style={styles.totalLabel}>Livraison</span>
                <span style={{ ...styles.totalValue, color: shipping === 0 ? "#10b981" : "#f1f5f9" }}>
                  {shipping === 0 ? 'Gratuite' : formatPrice(shipping)}
                </span>
              </div>
              <div style={styles.totalRow}>
                <span style={styles.totalLabel}>TVA (19%)</span>
                <span style={styles.totalValue}>{formatPrice(tax)}</span>
              </div>
              <div style={styles.divider} />
              <div style={styles.totalRow}>
                <span style={{ ...styles.totalLabel, color: "#f1f5f9", fontWeight: 700 }}>Total</span>
                <span style={{ ...styles.totalValue, color: "#38bdf8", fontWeight: 700, fontSize: "1.1rem" }}>
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: "2rem", maxWidth: "1100px", margin: "0 auto", color: "#e2e8f0", minHeight: "100vh", fontFamily: "GeistMono, monospace" },
  title: { fontSize: "1.5rem", fontWeight: 700, color: "#f8fafc", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "2rem" },
  grid: { display: "grid", gridTemplateColumns: "1fr 360px", gap: "2rem", alignItems: "start" },
  left: { display: "flex", flexDirection: "column", gap: "1.5rem" },
  right: { position: "sticky", top: "2rem" },
  section: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(56,189,248,0.15)", borderRadius: "12px", padding: "1.5rem" },
  sectionHeader: { display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.25rem" },
  sectionTitle: { fontSize: "0.85rem", fontWeight: 700, color: "#38bdf8", textTransform: "uppercase", letterSpacing: "0.08em", margin: 0 },
  formGrid: { display: "flex", flexWrap: "wrap" as const, gap: "1rem" },
  fieldFull: { width: "100%", display: "flex", flexDirection: "column", gap: "0.4rem" },
  fieldHalf: { flex: 1, minWidth: "140px", display: "flex", flexDirection: "column", gap: "0.4rem" },
  label: { fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" },
  input: { padding: "0.65rem 0.85rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(56,189,248,0.2)", borderRadius: "8px", color: "#f8fafc", fontSize: "0.875rem", outline: "none", width: "100%", boxSizing: "border-box" as const, fontFamily: "inherit" },
  paymentGrid: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  paymentOption: { display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "0.85rem 1rem", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", cursor: "pointer", textAlign: "left", width: "100%" },
  paymentOptionActive: { background: "rgba(56,189,248,0.08)", border: "1px solid rgba(56,189,248,0.4)" },
  paymentLabel: { color: "#f1f5f9", fontSize: "0.875rem", fontWeight: 600, fontFamily: "GeistMono, monospace" },
  paymentDesc: { color: "#64748b", fontSize: "0.75rem", marginTop: "0.2rem", fontFamily: "GeistMono, monospace" },
  errorBox: { marginTop: "1rem", padding: "0.75rem 1rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", color: "#ef4444", fontSize: "0.85rem" },
  submitBtn: { marginTop: "1.5rem", width: "100%", padding: "0.85rem", background: "#38bdf8", color: "#0f172a", border: "none", borderRadius: "8px", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", textTransform: "uppercase", letterSpacing: "0.05em", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", fontFamily: "GeistMono, monospace" },
  summary: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(56,189,248,0.15)", borderRadius: "12px", padding: "1.5rem" },
  itemsList: { display: "flex", flexDirection: "column", gap: "0.6rem", marginTop: "1rem" },
  itemRow: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" },
  itemName: { color: "#94a3b8", fontSize: "0.8rem", flex: 1 },
  itemQty: { color: "#64748b" },
  itemPrice: { color: "#f1f5f9", fontSize: "0.8rem", fontWeight: 600, whiteSpace: "nowrap" as const },
  divider: { borderTop: "1px solid rgba(255,255,255,0.07)", margin: "1rem 0" },
  totalsGrid: { display: "flex", flexDirection: "column", gap: "0.5rem" },
  totalRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  totalLabel: { fontSize: "0.8rem", color: "#64748b" },
  totalValue: { fontSize: "0.85rem", color: "#f1f5f9" },
  emptyContainer: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60vh", gap: "1rem" },
  emptyText: { color: "#94a3b8", fontSize: "1rem" },
  backBtn: { padding: "0.65rem 1.5rem", background: "#38bdf8", color: "#0f172a", border: "none", borderRadius: "8px", fontWeight: 700, cursor: "pointer" },
  successContainer: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60vh", gap: "1rem", textAlign: "center" },
  successTitle: { color: "#10b981", fontSize: "1.5rem", fontWeight: 700, margin: 0 },
  successText: { color: "#94a3b8", fontSize: "0.9rem", margin: 0 },
}