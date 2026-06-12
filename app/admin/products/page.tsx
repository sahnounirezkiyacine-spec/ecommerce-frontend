"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import api from "../../lib/api";
import { Plus, X, Pencil, Trash2, Search, AlertTriangle } from "lucide-react";

// --- Types ---
interface Product {
  _id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  brand: string;
  sku: string;
  thumbnail: string;
  shortDescription: string;
  description: string;
  isActive: boolean;
}

// --- Catégories ---
const CATEGORIES = [
  "smartphones", "laptops", "tablets", "accessories",
  "audio", "gaming", "cameras", "tv", "components", "other",
];
const CAT_LABELS: Record<string, string> = {
  smartphones: "Smartphones", laptops: "Laptops", tablets: "Tablettes",
  accessories: "Accessoires", audio: "Audio", gaming: "Gaming",
  cameras: "Caméras", tv: "TV", components: "Composants", other: "Autres",
};

// --- API calls ---
async function fetchProducts(search: string, category: string, page: number) {
  const params: Record<string, unknown> = { page, limit: 12 };
  if (search) params["search"] = search;
  if (category) params["category"] = category;
  const { data } = await api.get("/products", { params });
  return data.data ?? { items: [], total: 0, totalPages: 1 };
}

async function createProduct(product: Record<string, unknown>) {
  const { data } = await api.post("/products", product);
  return data;
}

async function updateProduct({ id, payload }: { id: string; payload: Record<string, unknown> }) {
  const { data } = await api.put(`/products/${id}`, payload);
  return data;
}

async function deleteProduct(id: string) {
  const { data } = await api.delete(`/products/${id}`);
  return data;
}

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-products", search, category, page],
    queryFn: () => fetchProducts(search, category, page),
    staleTime: 30_000,
    retry: 1,
  });

  const products: Product[] = data?.items ?? [];
  const totalPages: number = data?.totalPages ?? 1;
  const total: number = data?.total ?? 0;

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      setShowForm(false);
      form.reset();
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      setShowForm(false);
      setEditProduct(null);
      form.reset();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-products"] }),
  });

  const form = useForm({
    defaultValues: {
      name: "", price: "", stock: "", category: "smartphones",
      brand: "", sku: "", thumbnail: "", shortDescription: "", description: "",
    },
    onSubmit: async ({ value }) => {
      const payload = {
        name: value.name,
        price: Number(value.price),
        stock: Number(value.stock),
        category: value.category,
        brand: value.brand,
        sku: value.sku,
        thumbnail: value.thumbnail || "https://via.placeholder.com/400",
        shortDescription: value.shortDescription,
        description: value.description || value.shortDescription,
      };
      if (editProduct) {
        updateMutation.mutate({ id: editProduct._id, payload });
      } else {
        createMutation.mutate(payload);
      }
    },
  });

  const openEdit = (p: Product) => {
    setEditProduct(p);
    form.setFieldValue("name", p.name);
    form.setFieldValue("price", String(p.price));
    form.setFieldValue("stock", String(p.stock));
    form.setFieldValue("category", p.category);
    form.setFieldValue("brand", p.brand ?? "");
    form.setFieldValue("sku", p.sku ?? "");
    form.setFieldValue("thumbnail", p.thumbnail ?? "");
    form.setFieldValue("shortDescription", p.shortDescription ?? "");
    form.setFieldValue("description", p.description ?? "");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditProduct(null);
    form.reset();
  };

  const lowStock = products.filter(p => p.stock <= 5).length;

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Produits</h1>
        <button style={styles.addBtn} onClick={() => { setEditProduct(null); form.reset(); setShowForm(true); }}>
          <Plus size={16} /> Ajouter
        </button>
      </div>

      {/* Mini stats */}
      <div style={styles.miniStats}>
        {[
          { label: "Total", val: total, color: "#38bdf8" },
          { label: "Stock critique", val: lowStock, color: "#ef4444" },
          { label: "Catégories", val: CATEGORIES.length, color: "#f59e0b" },
          { label: "Actifs", val: products.filter(p => p.isActive).length, color: "#10b981" },
        ].map(s => (
          <div key={s.label} style={styles.miniCard}>
            <span style={{ ...styles.miniVal, color: s.color }}>{s.val}</span>
            <span style={styles.miniLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <div style={styles.searchWrap}>
          <Search size={14} color="#64748b" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }} />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Rechercher un produit..."
            style={styles.searchInput}
          />
        </div>
        <select
          value={category}
          onChange={e => { setCategory(e.target.value); setPage(1); }}
          style={styles.select}
        >
          <option value="">Toutes catégories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
        </select>
        <span style={{ color: "#64748b", fontSize: "0.8rem" }}>{total} produit{total > 1 ? "s" : ""}</span>
      </div>

      {/* Modal ajout / modification */}
      {showForm && (
        <div style={styles.overlay} onClick={e => e.target === e.currentTarget && closeForm()}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>{editProduct ? "Modifier le produit" : "Nouveau produit"}</h2>
              <button style={styles.closeBtn} onClick={closeForm}><X size={18} /></button>
            </div>
            <form onSubmit={e => { e.preventDefault(); form.handleSubmit(); }} style={styles.formGrid}>
              
              {/* Thumbnail */}
              <form.Field name="thumbnail">
                {f => (
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>URL Image</label>
                    <input type="text" value={f.state.value} onChange={e => f.handleChange(e.target.value)}
                      style={styles.input} placeholder="https://images.unsplash.com/..." />
                  </div>
                )}
              </form.Field>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <form.Field name="name">
                  {f => (
                    <div style={styles.fieldGroup}>
                      <label style={styles.label}>Nom *</label>
                      <input type="text" value={f.state.value} onChange={e => f.handleChange(e.target.value)}
                        style={styles.input} placeholder="iPhone 16 Pro" required />
                    </div>
                  )}
                </form.Field>
                <form.Field name="brand">
                  {f => (
                    <div style={styles.fieldGroup}>
                      <label style={styles.label}>Marque *</label>
                      <input type="text" value={f.state.value} onChange={e => f.handleChange(e.target.value)}
                        style={styles.input} placeholder="Apple" required />
                    </div>
                  )}
                </form.Field>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <form.Field name="price">
                  {f => (
                    <div style={styles.fieldGroup}>
                      <label style={styles.label}>Prix (DA) *</label>
                      <input type="number" value={f.state.value} onChange={e => f.handleChange(e.target.value)}
                        style={styles.input} placeholder="180000" required />
                    </div>
                  )}
                </form.Field>
                <form.Field name="stock">
                  {f => (
                    <div style={styles.fieldGroup}>
                      <label style={styles.label}>Stock *</label>
                      <input type="number" value={f.state.value} onChange={e => f.handleChange(e.target.value)}
                        style={styles.input} placeholder="25" required />
                    </div>
                  )}
                </form.Field>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <form.Field name="category">
                  {f => (
                    <div style={styles.fieldGroup}>
                      <label style={styles.label}>Catégorie *</label>
                      <select value={f.state.value} onChange={e => f.handleChange(e.target.value)} style={styles.input}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
                      </select>
                    </div>
                  )}
                </form.Field>
                <form.Field name="sku">
                  {f => (
                    <div style={styles.fieldGroup}>
                      <label style={styles.label}>SKU *</label>
                      <input type="text" value={f.state.value} onChange={e => f.handleChange(e.target.value)}
                        style={styles.input} placeholder="IPH16PRO-256" required />
                    </div>
                  )}
                </form.Field>
              </div>

              <form.Field name="shortDescription">
                {f => (
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Description courte *</label>
                    <input type="text" value={f.state.value} onChange={e => f.handleChange(e.target.value)}
                      style={styles.input} placeholder="iPhone 16 Pro 256GB Titane" required />
                  </div>
                )}
              </form.Field>

              <form.Field name="description">
                {f => (
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Description complète</label>
                    <textarea value={f.state.value} onChange={e => f.handleChange(e.target.value)}
                      style={{ ...styles.input, minHeight: 80, resize: "vertical" }}
                      placeholder="Description détaillée du produit..." />
                  </div>
                )}
              </form.Field>

              <button type="submit" style={styles.submitBtn}
                disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending
                  ? "Enregistrement..."
                  : editProduct ? "Mettre à jour" : "Ajouter le produit"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <div style={styles.tableCard}>
        {isLoading ? (
          <div style={styles.center}>
            <div style={styles.spinner} />
            <p style={{ color: "#38bdf8" }}>Chargement...</p>
          </div>
        ) : isError ? (
          <div style={styles.center}>
            <p style={{ color: "#ef4444" }}>Erreur — vérifiez que le backend tourne sur localhost:3000</p>
          </div>
        ) : products.length === 0 ? (
          <div style={styles.center}>
            <p style={{ color: "#64748b" }}>Aucun produit trouvé</p>
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {["Produit", "Catégorie", "Prix", "Stock", "Statut", "Actions"].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product._id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      {product.thumbnail ? (
                        <img src={product.thumbnail} alt={product.name}
                          style={{ width: 36, height: 36, objectFit: "contain", borderRadius: 6, background: "#1e293b" }} />
                      ) : (
                        <div style={{ width: 36, height: 36, borderRadius: 6, background: "#1e293b", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ fontSize: "0.6rem", color: "#64748b" }}>IMG</span>
                        </div>
                      )}
                      <div>
                        <p style={{ color: "#f1f5f9", fontWeight: 600, fontSize: "0.875rem", margin: 0 }}>{product.name}</p>
                        <p style={{ color: "#64748b", fontSize: "0.75rem", margin: 0 }}>{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.categoryBadge}>{CAT_LABELS[product.category] ?? product.category}</span>
                  </td>
                  <td style={{ ...styles.td, fontFamily: "monospace", fontWeight: 600 }}>
                    {product.price.toLocaleString("fr-DZ")} DA
                  </td>
                  <td style={styles.td}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {product.stock <= 5 && <AlertTriangle size={13} color="#ef4444" />}
                      <span style={{ color: product.stock === 0 ? "#ef4444" : product.stock <= 5 ? "#f59e0b" : "#10b981", fontWeight: 600 }}>
                        {product.stock}
                      </span>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge,
                      background: product.isActive ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.12)",
                      color: product.isActive ? "#10b981" : "#ef4444",
                      border: `1px solid ${product.isActive ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)"}`,
                    }}>
                      {product.isActive ? "Actif" : "Inactif"}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button style={styles.editBtn} onClick={() => openEdit(product)} title="Modifier">
                        <Pencil size={13} />
                      </button>
                      <button style={styles.deleteBtn}
                        onClick={() => { if (confirm(`Supprimer "${product.name}" ?`)) deleteMutation.mutate(product._id) }}
                        disabled={deleteMutation.isPending}
                        title="Supprimer">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={styles.pagination}>
            <button style={{ ...styles.pageBtn, opacity: page === 1 ? 0.4 : 1 }}
              onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>←</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)} style={{
                ...styles.pageBtn,
                background: p === page ? "rgba(56,189,248,0.2)" : "transparent",
                color: p === page ? "#38bdf8" : "#64748b",
                border: `1px solid ${p === page ? "rgba(56,189,248,0.4)" : "rgba(255,255,255,0.08)"}`,
              }}>{p}</button>
            ))}
            <button style={{ ...styles.pageBtn, opacity: page === totalPages ? 0.4 : 1 }}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>→</button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: "2rem", color: "#e2e8f0", minHeight: "100vh" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" },
  title: { fontSize: "1.75rem", fontWeight: 700, color: "#f8fafc", textTransform: "uppercase", letterSpacing: "0.05em" },
  addBtn: {
    display: "flex", alignItems: "center", gap: "0.5rem",
    padding: "0.6rem 1.2rem", background: "#38bdf8", color: "#0f172a",
    border: "none", borderRadius: "8px", fontWeight: 700, fontSize: "0.85rem",
    cursor: "pointer", textTransform: "uppercase", letterSpacing: "0.05em",
  },
  miniStats: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.75rem", marginBottom: "1.25rem" },
  miniCard: {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(56,189,248,0.12)",
    borderRadius: "8px", padding: "0.85rem 1rem",
    display: "flex", alignItems: "center", gap: "0.75rem",
  },
  miniVal: { fontSize: "1.25rem", fontWeight: 700, fontFamily: "monospace" },
  miniLabel: { fontSize: "0.75rem", color: "#64748b" },
  filters: { display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem", flexWrap: "wrap" },
  searchWrap: { position: "relative", flex: 1, minWidth: 200, maxWidth: 320 },
  searchInput: {
    width: "100%", padding: "0.55rem 0.85rem 0.55rem 2rem",
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(56,189,248,0.2)",
    borderRadius: "8px", color: "#f8fafc", fontSize: "0.85rem", outline: "none",
  },
  select: {
    padding: "0.55rem 0.85rem", background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(56,189,248,0.2)", borderRadius: "8px",
    color: "#94a3b8", fontSize: "0.85rem", cursor: "pointer", outline: "none",
  },
  tableCard: {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(56,189,248,0.15)",
    borderRadius: "10px", padding: "1rem", overflowX: "auto",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    textAlign: "left", padding: "0.6rem 1rem", fontSize: "0.7rem",
    color: "#64748b", textTransform: "uppercase", letterSpacing: "0.1em",
    borderBottom: "1px solid rgba(56,189,248,0.1)",
  },
  tr: { borderBottom: "1px solid rgba(255,255,255,0.05)" },
  td: { padding: "0.75rem 1rem", fontSize: "0.875rem", color: "#cbd5e1" },
  badge: { padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: 600 },
  categoryBadge: {
    padding: "0.2rem 0.5rem", background: "rgba(56,189,248,0.1)",
    color: "#38bdf8", borderRadius: "4px", fontSize: "0.75rem",
  },
  editBtn: {
    padding: "0.4rem", background: "rgba(167,139,250,0.1)",
    border: "1px solid rgba(167,139,250,0.3)", borderRadius: "6px",
    color: "#a78bfa", cursor: "pointer", display: "flex", alignItems: "center",
  },
  deleteBtn: {
    padding: "0.4rem", background: "rgba(239,68,68,0.1)",
    border: "1px solid rgba(239,68,68,0.3)", borderRadius: "6px",
    color: "#ef4444", cursor: "pointer", display: "flex", alignItems: "center",
  },
  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
    backdropFilter: "blur(4px)", display: "flex", alignItems: "center",
    justifyContent: "center", zIndex: 100, padding: "1rem",
  },
  modal: {
    background: "#0f172a", border: "1px solid rgba(56,189,248,0.2)",
    borderRadius: "14px", padding: "1.75rem", width: "100%", maxWidth: "520px",
    maxHeight: "90vh", overflowY: "auto",
  },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" },
  modalTitle: { color: "#38bdf8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", fontSize: "0.95rem" },
  closeBtn: { background: "transparent", border: "none", color: "#94a3b8", cursor: "pointer" },
  formGrid: { display: "flex", flexDirection: "column", gap: "0.85rem" },
  fieldGroup: { display: "flex", flexDirection: "column", gap: "0.4rem" },
  label: { fontSize: "0.7rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" },
  input: {
    padding: "0.65rem 0.85rem", background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(56,189,248,0.2)", borderRadius: "8px",
    color: "#f8fafc", fontSize: "0.875rem", outline: "none", width: "100%",
  },
  submitBtn: {
    marginTop: "0.5rem", padding: "0.75rem", background: "#38bdf8",
    color: "#0f172a", border: "none", borderRadius: "8px", fontWeight: 700,
    fontSize: "0.875rem", cursor: "pointer", textTransform: "uppercase", letterSpacing: "0.05em",
  },
  center: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "3rem", gap: "1rem" },
  spinner: { width: 32, height: 32, border: "3px solid rgba(56,189,248,0.2)", borderTop: "3px solid #38bdf8", borderRadius: "50%", animation: "spin 0.8s linear infinite" },
  pagination: { display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", paddingTop: "1rem", borderTop: "1px solid rgba(56,189,248,0.1)" },
  pageBtn: { width: 32, height: 32, borderRadius: "7px", fontSize: "0.8rem", fontFamily: "monospace", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
};