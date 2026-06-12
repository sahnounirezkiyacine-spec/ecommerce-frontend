"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";

// --- Types ---
interface Order {
  _id: string;
  orderNumber: string;
  user: { firstName: string; lastName: string; email: string } | string;
  items: { quantity: number }[];
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

// --- Fetch depuis le vrai backend ---
async function fetchOrders(page: number, status: string): Promise<{ items: Order[]; total: number; totalPages: number }> {
  const params: Record<string, unknown> = { page, limit: 10 };
  if (status) params["status"] = status;
  const { data } = await api.get("/admin/orders", { params });
  return data.data ?? { items: [], total: 0, totalPages: 1 };
}

async function updateOrderStatus(payload: { id: string; status: string }) {
  const { data } = await api.put(`/admin/orders/${payload.id}/status`, { status: payload.status });
  return data;
}

// --- Config statuts ---
const statusConfig: Record<string, { label: string; color: string }> = {
  pending:    { label: "En attente",  color: "#f59e0b" },
  confirmed:  { label: "Confirmée",   color: "#3b82f6" },
  processing: { label: "En cours",    color: "#8b5cf6" },
  shipped:    { label: "Expédiée",    color: "#06b6d4" },
  delivered:  { label: "Livrée",      color: "#10b981" },
  cancelled:  { label: "Annulée",     color: "#ef4444" },
  refunded:   { label: "Remboursée",  color: "#64748b" },
};

const paymentConfig: Record<string, { label: string; color: string }> = {
  paid:     { label: "Payé",       color: "#10b981" },
  pending:  { label: "En attente", color: "#f59e0b" },
  failed:   { label: "Échoué",     color: "#ef4444" },
  refunded: { label: "Remboursé",  color: "#64748b" },
};

const nextStatus: Record<string, string> = {
  pending:    "confirmed",
  confirmed:  "processing",
  processing: "shipped",
  shipped:    "delivered",
};

const STATUSES = ["", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-orders", page, filterStatus],
    queryFn: () => fetchOrders(page, filterStatus),
    staleTime: 30_000,
    retry: 1,
  });

  const mutation = useMutation({
    mutationFn: updateOrderStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      setSelectedOrder(null);
    },
  });

  const orders = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;

  const getClientName = (user: Order["user"]) => {
    if (typeof user === "object") return `${user.firstName} ${user.lastName}`;
    return "Client";
  };

  const getItemCount = (items: Order["items"]) =>
    items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Commandes</h1>

      {/* Toolbar */}
      <div style={styles.toolbar}>
        <span style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
          {total} commande{total > 1 ? "s" : ""}
        </span>
        <select
          value={filterStatus}
          onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
          style={styles.select}
        >
          {STATUSES.map(s => (
            <option key={s} value={s}>
              {s ? statusConfig[s]?.label : "Tous les statuts"}
            </option>
          ))}
        </select>
      </div>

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
        ) : orders.length === 0 ? (
          <div style={styles.center}>
            <p style={{ color: "#64748b" }}>Aucune commande trouvée</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {["N° Commande", "Client", "Articles", "Total", "Paiement", "Statut", "Date", "Action"].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map(order => {
                  const s = statusConfig[order.status] ?? { label: order.status, color: "#64748b" };
                  const p = paymentConfig[order.paymentStatus] ?? { label: order.paymentStatus, color: "#64748b" };
                  const next = nextStatus[order.status];
                  return (
                    <tr key={order._id} style={styles.tr}>
                      <td style={{ ...styles.td, color: "#38bdf8", fontFamily: "monospace", fontWeight: 600 }}>
                        {order.orderNumber}
                      </td>
                      <td style={styles.td}>{getClientName(order.user)}</td>
                      <td style={{ ...styles.td, textAlign: "center" }}>{getItemCount(order.items)}</td>
                      <td style={{ ...styles.td, fontWeight: 600 }}>
                        {order.total.toLocaleString("fr-DZ")} DA
                      </td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, background: `${p.color}22`, color: p.color, border: `1px solid ${p.color}44` }}>
                          {p.label}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, background: `${s.color}22`, color: s.color, border: `1px solid ${s.color}44` }}>
                          {s.label}
                        </span>
                      </td>
                      <td style={{ ...styles.td, color: "#64748b", fontSize: "0.8rem" }}>
                        {order.createdAt?.slice(0, 10)}
                      </td>
                      <td style={styles.td}>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button style={styles.viewBtn} onClick={() => setSelectedOrder(order)}>
                            Voir
                          </button>
                          {next && (
                            <button
                              style={styles.actionBtn}
                              onClick={() => mutation.mutate({ id: order._id, status: next })}
                              disabled={mutation.isPending}
                            >
                              → {statusConfig[next]?.label}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={styles.pagination}>
            <button
              style={{ ...styles.pageBtn, opacity: page === 1 ? 0.4 : 1 }}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              ←
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                style={{ ...styles.pageBtn, background: p === page ? "rgba(56,189,248,0.2)" : "transparent", color: p === page ? "#38bdf8" : "#64748b", border: `1px solid ${p === page ? "rgba(56,189,248,0.4)" : "rgba(255,255,255,0.08)"}` }}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            ))}
            <button
              style={{ ...styles.pageBtn, opacity: page === totalPages ? 0.4 : 1 }}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              →
            </button>
          </div>
        )}
      </div>

      {/* Modal détail commande */}
      {selectedOrder && (
        <div style={styles.overlay} onClick={() => setSelectedOrder(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div>
                <p style={{ color: "#38bdf8", fontFamily: "monospace", fontWeight: 700, fontSize: "1rem" }}>
                  {selectedOrder.orderNumber}
                </p>
                <p style={{ color: "#64748b", fontSize: "0.8rem", marginTop: "2px" }}>
                  {getClientName(selectedOrder.user)}
                </p>
              </div>
              <button style={styles.closeBtn} onClick={() => setSelectedOrder(null)}>✕</button>
            </div>

            {/* Articles */}
            <div style={styles.modalSection}>
              <p style={styles.modalSectionTitle}>Articles ({getItemCount(selectedOrder.items)})</p>
              {selectedOrder.items?.map((item: any, i) => (
                <div key={i} style={styles.modalRow}>
                  <span style={{ color: "#94a3b8" }}>
                    {typeof item.product === "object" ? item.product.name : "Produit"} × {item.quantity}
                  </span>
                  <span style={{ color: "#38bdf8", fontFamily: "monospace" }}>
                    {(item.priceAtTime * item.quantity).toLocaleString("fr-DZ")} DA
                  </span>
                </div>
              ))}
              <div style={{ ...styles.modalRow, borderTop: "1px solid rgba(56,189,248,0.1)", marginTop: "8px", paddingTop: "8px" }}>
                <span style={{ color: "#f8fafc", fontWeight: 700 }}>Total</span>
                <span style={{ color: "#38bdf8", fontFamily: "monospace", fontWeight: 700 }}>
                  {selectedOrder.total.toLocaleString("fr-DZ")} DA
                </span>
              </div>
            </div>

            {/* Changer statut */}
            <div style={styles.modalSection}>
              <p style={styles.modalSectionTitle}>Changer le statut</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                {Object.entries(statusConfig).map(([key, val]) => (
                  <button
                    key={key}
                    onClick={() => mutation.mutate({ id: selectedOrder._id, status: key })}
                    disabled={selectedOrder.status === key || mutation.isPending}
                    style={{
                      padding: "0.5rem",
                      borderRadius: "7px",
                      border: `1px solid ${selectedOrder.status === key ? val.color : "rgba(255,255,255,0.08)"}`,
                      background: selectedOrder.status === key ? `${val.color}22` : "transparent",
                      color: selectedOrder.status === key ? val.color : "#64748b",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      cursor: selectedOrder.status === key ? "default" : "pointer",
                      opacity: mutation.isPending ? 0.5 : 1,
                    }}
                  >
                    {val.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: "2rem", color: "#e2e8f0", minHeight: "100vh" },
  title: {
    fontSize: "1.75rem", fontWeight: 700, color: "#f8fafc",
    textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1rem",
  },
  toolbar: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    marginBottom: "1rem",
  },
  select: {
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(56,189,248,0.2)",
    borderRadius: "7px", padding: "0.5rem 0.75rem", color: "#94a3b8",
    fontSize: "0.85rem", cursor: "pointer", outline: "none",
  },
  tableCard: {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(56,189,248,0.15)",
    borderRadius: "10px", padding: "1rem",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    textAlign: "left", padding: "0.6rem 1rem", fontSize: "0.7rem",
    color: "#64748b", textTransform: "uppercase", letterSpacing: "0.1em",
    borderBottom: "1px solid rgba(56,189,248,0.1)",
  },
  tr: { borderBottom: "1px solid rgba(255,255,255,0.05)" },
  td: { padding: "0.75rem 1rem", fontSize: "0.875rem", color: "#cbd5e1" },
  badge: {
    padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem",
    fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap",
  },
  viewBtn: {
    padding: "0.3rem 0.6rem", background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)", borderRadius: "6px",
    color: "#94a3b8", fontSize: "0.75rem", cursor: "pointer",
  },
  actionBtn: {
    padding: "0.3rem 0.75rem", background: "rgba(56,189,248,0.1)",
    border: "1px solid rgba(56,189,248,0.3)", borderRadius: "6px",
    color: "#38bdf8", fontSize: "0.75rem", cursor: "pointer", fontWeight: 600,
  },
  pagination: {
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: "6px", paddingTop: "1rem", borderTop: "1px solid rgba(56,189,248,0.1)",
  },
  pageBtn: {
    width: 32, height: 32, borderRadius: "7px", fontSize: "0.8rem",
    fontFamily: "monospace", cursor: "pointer", display: "flex",
    alignItems: "center", justifyContent: "center",
  },
  center: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", padding: "3rem", gap: "1rem",
  },
  spinner: {
    width: 32, height: 32, border: "3px solid rgba(56,189,248,0.2)",
    borderTop: "3px solid #38bdf8", borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
    backdropFilter: "blur(4px)", zIndex: 50,
    display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem",
  },
  modal: {
    background: "#16202d", border: "1px solid rgba(56,189,248,0.2)",
    borderRadius: "14px", padding: "1.5rem", width: "100%", maxWidth: "480px",
    maxHeight: "90vh", overflowY: "auto",
  },
  modalHeader: {
    display: "flex", alignItems: "flex-start", justifyContent: "space-between",
    marginBottom: "1.25rem",
  },
  closeBtn: {
    background: "transparent", border: "none", color: "#64748b",
    fontSize: "1rem", cursor: "pointer",
  },
  modalSection: {
    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(56,189,248,0.1)",
    borderRadius: "8px", padding: "1rem", marginBottom: "1rem",
  },
  modalSectionTitle: {
    color: "#38bdf8", fontSize: "0.75rem", fontWeight: 600,
    textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.75rem",
  },
  modalRow: {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", padding: "4px 0", fontSize: "0.875rem",
  },
};