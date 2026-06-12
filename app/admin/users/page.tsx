"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import api from "@/app/lib/api";
import { Trash2, X, User, ShieldCheck, ShieldOff } from "lucide-react";

// --- Type ---
interface UserItem {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "user" | "admin";
  createdAt: string;
}

// --- API calls ---
async function fetchUsers(): Promise<UserItem[]> {
  const { data } = await api.get("/admin/users");
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

async function deleteUser(id: string) {
  await api.delete(`/admin/users/${id}`);
}

async function toggleRole(payload: { id: string; role: "user" | "admin" }) {
  const { data } = await api.put(`/admin/users/${payload.id}/status`, {
    role: payload.role,
  });
  return data;
}

// --- Detail Modal ---
function UserDetailModal({ user, onClose }: { user: UserItem; onClose: () => void }) {
  const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.email;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>Détails utilisateur</h2>
          <button style={styles.closeBtn} onClick={onClose}><X size={18} /></button>
        </div>

        <div style={{ display: "flex", justifyContent: "center", marginBottom: "1.5rem" }}>
          <div style={styles.bigAvatar}>
            {(user.firstName ?? user.email ?? "?").charAt(0).toUpperCase()}
          </div>
        </div>

        <div style={styles.detailGrid}>
          {[
            { label: "ID", value: user._id },
            { label: "Prénom", value: user.firstName ?? "—" },
            { label: "Nom", value: user.lastName ?? "—" },
            { label: "Email", value: user.email },
            { label: "Rôle", value: user.role },
            { label: "Inscrit le", value: new Date(user.createdAt).toLocaleDateString("fr-FR") },
          ].map((item) => (
            <div key={item.label} style={styles.detailRow}>
              <span style={styles.detailLabel}>{item.label}</span>
              <span style={{
                ...styles.detailValue,
                color: item.label === "Rôle"
                  ? user.role === "admin" ? "#38bdf8" : "#10b981"
                  : "#f1f5f9",
              }}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Main Page ---
export default function UsersPage() {
  const queryClient = useQueryClient();
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [search, setSearch] = useState("");

  const { data: users = [], isLoading, isError } = useQuery({
    queryKey: ["admin-users"],
    queryFn: fetchUsers,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  const roleMutation = useMutation({
    mutationFn: toggleRole,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  const filtered = users.filter((u) => {
    const name = `${u.firstName ?? ""} ${u.lastName ?? ""}`.toLowerCase();
    const email = (u.email ?? "").toLowerCase();
    const q = search.toLowerCase();
    return name.includes(q) || email.includes(q);
  });

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Utilisateurs</h1>
        <span style={styles.count}>{users.length} inscrits</span>
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Rechercher par nom ou email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={styles.search}
      />

      {/* Table */}
      <div style={styles.tableCard}>
        {isLoading && <p style={{ color: "#94a3b8", padding: "1rem" }}>Chargement...</p>}
        {isError && <p style={{ color: "#ef4444", padding: "1rem" }}>Erreur de chargement.</p>}

        {!isLoading && !isError && (
          <table style={styles.table}>
            <thead>
              <tr>
                {["Utilisateur", "Email", "Rôle", "Inscrit le", "Actions"].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ ...styles.td, color: "#475569", textAlign: "center", padding: "2rem" }}>
                    Aucun utilisateur trouvé.
                  </td>
                </tr>
              ) : (
                filtered.map((user) => {
                  const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || "—";
                  const isAdmin = user.role === "admin";

                  return (
                    <tr key={user._id} style={styles.tr}>
                      {/* Nom */}
                      <td style={styles.td}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                          <div style={styles.avatar}>
                            {(user.firstName ?? user.email ?? "?").charAt(0).toUpperCase()}
                          </div>
                          <span style={{ color: "#f1f5f9", fontWeight: 500 }}>{fullName}</span>
                        </div>
                      </td>

                      {/* Email */}
                      <td style={{ ...styles.td, color: "#94a3b8" }}>{user.email}</td>

                      {/* Rôle */}
                      <td style={styles.td}>
                        <span style={{
                          ...styles.badge,
                          background: isAdmin ? "rgba(56,189,248,0.1)" : "rgba(16,185,129,0.1)",
                          color: isAdmin ? "#38bdf8" : "#10b981",
                          border: `1px solid ${isAdmin ? "rgba(56,189,248,0.3)" : "rgba(16,185,129,0.3)"}`,
                        }}>
                          {isAdmin ? "Admin" : "User"}
                        </span>
                      </td>

                      {/* Date */}
                      <td style={{ ...styles.td, color: "#64748b", fontSize: "0.8rem" }}>
                        {new Date(user.createdAt).toLocaleDateString("fr-FR")}
                      </td>

                      {/* Actions */}
                      <td style={styles.td}>
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          {/* Détails */}
                          <button style={styles.btnInfo} onClick={() => setSelectedUser(user)} title="Voir détails">
                            <User size={14} />
                          </button>

                          {/* Promouvoir / Rétrograder */}
                          <button
                            style={isAdmin ? styles.btnWarn : styles.btnSuccess}
                            onClick={() => roleMutation.mutate({ id: user._id, role: isAdmin ? "user" : "admin" })}
                            disabled={roleMutation.isPending}
                            title={isAdmin ? "Rétrograder en user" : "Promouvoir en admin"}
                          >
                            {isAdmin ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
                          </button>

                          {/* Supprimer */}
                          <button
                            style={styles.btnDanger}
                            onClick={() => {
                              if (confirm(`Supprimer ${fullName} ?`)) deleteMutation.mutate(user._id);
                            }}
                            disabled={deleteMutation.isPending}
                            title="Supprimer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      {selectedUser && (
        <UserDetailModal user={selectedUser} onClose={() => setSelectedUser(null)} />
      )}
    </div>
  );
}

// --- Styles ---
const styles: Record<string, React.CSSProperties> = {
  page: { padding: "2rem", color: "#e2e8f0" },
  header: { display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.25rem" },
  title: {
    fontSize: "1.75rem", fontWeight: 700, color: "#f8fafc",
    textTransform: "uppercase", letterSpacing: "0.05em", margin: 0,
  },
  count: {
    padding: "0.2rem 0.75rem",
    background: "rgba(56,189,248,0.1)",
    border: "1px solid rgba(56,189,248,0.25)",
    borderRadius: "20px", color: "#38bdf8", fontSize: "0.75rem", fontWeight: 600,
  },
  search: {
    width: "100%", maxWidth: "360px", padding: "0.65rem 1rem",
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(56,189,248,0.2)",
    borderRadius: "8px", color: "#f1f5f9", fontSize: "0.875rem",
    outline: "none", marginBottom: "1.25rem", boxSizing: "border-box",
  },
  tableCard: {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(56,189,248,0.15)",
    borderRadius: "10px", padding: "1.5rem", overflowX: "auto",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    textAlign: "left", padding: "0.6rem 1rem", fontSize: "0.7rem",
    color: "#64748b", textTransform: "uppercase", letterSpacing: "0.1em",
    borderBottom: "1px solid rgba(56,189,248,0.1)",
  },
  tr: { borderBottom: "1px solid rgba(255,255,255,0.05)" },
  td: { padding: "0.75rem 1rem", fontSize: "0.875rem", color: "#cbd5e1" },
  avatar: {
    width: 30, height: 30, borderRadius: "50%",
    background: "rgba(56,189,248,0.15)", border: "1px solid rgba(56,189,248,0.3)",
    color: "#38bdf8", display: "flex", alignItems: "center", justifyContent: "center",
    fontWeight: 700, fontSize: "0.8rem", flexShrink: 0,
  },
  badge: {
    padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem",
    fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em",
  },
  btnInfo: {
    padding: "0.4rem", background: "rgba(56,189,248,0.1)",
    border: "1px solid rgba(56,189,248,0.3)", borderRadius: "6px",
    color: "#38bdf8", cursor: "pointer", display: "flex", alignItems: "center",
  },
  btnWarn: {
    padding: "0.4rem", background: "rgba(245,158,11,0.1)",
    border: "1px solid rgba(245,158,11,0.3)", borderRadius: "6px",
    color: "#f59e0b", cursor: "pointer", display: "flex", alignItems: "center",
  },
  btnSuccess: {
    padding: "0.4rem", background: "rgba(16,185,129,0.1)",
    border: "1px solid rgba(16,185,129,0.3)", borderRadius: "6px",
    color: "#10b981", cursor: "pointer", display: "flex", alignItems: "center",
  },
  btnDanger: {
    padding: "0.4rem", background: "rgba(239,68,68,0.1)",
    border: "1px solid rgba(239,68,68,0.3)", borderRadius: "6px",
    color: "#ef4444", cursor: "pointer", display: "flex", alignItems: "center",
  },
  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
  },
  modal: {
    background: "#0f172a", border: "1px solid rgba(56,189,248,0.2)",
    borderRadius: "12px", padding: "2rem", width: "400px", maxWidth: "90vw",
  },
  modalHeader: {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", marginBottom: "1.5rem",
  },
  modalTitle: {
    color: "#38bdf8", fontWeight: 700, textTransform: "uppercase",
    letterSpacing: "0.08em", fontSize: "0.95rem", margin: 0,
  },
  closeBtn: { background: "transparent", border: "none", color: "#94a3b8", cursor: "pointer" },
  bigAvatar: {
    width: 64, height: 64, borderRadius: "50%",
    background: "rgba(56,189,248,0.15)", border: "2px solid rgba(56,189,248,0.4)",
    color: "#38bdf8", display: "flex", alignItems: "center",
    justifyContent: "center", fontWeight: 700, fontSize: "1.5rem",
  },
  detailGrid: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  detailRow: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "0.6rem 0.75rem", background: "rgba(255,255,255,0.03)",
    borderRadius: "6px", border: "1px solid rgba(255,255,255,0.05)",
  },
  detailLabel: { fontSize: "0.75rem", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" },
  detailValue: { fontSize: "0.85rem", fontWeight: 500 },
};