"use client";

import { useQuery } from "@tanstack/react-query";
import api from "../../lib/api";
import { Package, ShoppingCart, Users, TrendingUp } from "lucide-react";

// --- Types ---
interface StatsData {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  recentOrders: Order[];
}

interface Order {
  id: string;
  customerName: string;
  total: number;
  status: "pending" | "processing" | "delivered" | "cancelled";
  date: string;
}

// --- Fetch depuis le vrai backend ---
async function fetchStats(): Promise<StatsData> {
  const [dashRes, ordersRes, usersRes] = await Promise.all([
    api.get("/admin/dashboard"),
    api.get("/admin/orders?limit=5"),
    api.get("/admin/users"),
  ]);

  const dash = dashRes.data.data;
  const orders = ordersRes.data.data?.items ?? [];
  const users = usersRes.data.data ?? [];

  // Calcul du total produits vendus
  const totalProducts = dash?.products?.total ?? 0;

  return {
    totalRevenue: dash?.revenue?.thisMonth ?? 0,
    totalOrders: dash?.orders?.total ?? 0,
    totalProducts,
    totalUsers: users.length,
    recentOrders: orders.map((o: any) => ({
      id: o.orderNumber,
      customerName:
        typeof o.user === "object"
          ? `${o.user.firstName} ${o.user.lastName}`
          : "Client",
      total: o.total,
      status:
        o.status === "confirmed" || o.status === "processing"
          ? "processing"
          : o.status === "delivered"
          ? "delivered"
          : o.status === "cancelled"
          ? "cancelled"
          : "pending",
      date: o.createdAt?.slice(0, 10) ?? "",
    })),
  };
}

// --- Status badge config ---
const statusConfig = {
  pending:    { label: "En attente", color: "#f59e0b" },
  processing: { label: "En cours",   color: "#3b82f6" },
  delivered:  { label: "Livré",      color: "#10b981" },
  cancelled:  { label: "Annulé",     color: "#ef4444" },
};

export default function DashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: fetchStats,
    staleTime: 30_000,
    retry: 1,
  });

  if (isLoading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner} />
        <p style={{ color: "#38bdf8" }}>Chargement...</p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div style={styles.loadingContainer}>
        <p style={{ color: "#ef4444", marginBottom: "0.5rem" }}>
          Impossible de charger les données.
        </p>
        <p style={{ color: "#64748b", fontSize: "0.85rem" }}>
          Vérifiez que le backend tourne sur{" "}
          <span style={{ color: "#38bdf8" }}>http://localhost:3000</span>
        </p>
      </div>
    );
  }

  const stats = [
    {
      label: "Revenus ce mois",
      value: `${data.totalRevenue.toLocaleString("fr-DZ")} DA`,
      icon: TrendingUp,
      color: "#38bdf8",
    },
    {
      label: "Commandes",
      value: data.totalOrders,
      icon: ShoppingCart,
      color: "#a78bfa",
    },
    {
      label: "Produits",
      value: data.totalProducts,
      icon: Package,
      color: "#34d399",
    },
    {
      label: "Utilisateurs",
      value: data.totalUsers,
      icon: Users,
      color: "#fb923c",
    },
  ];

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Tableau de bord</h1>

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        {stats.map((stat) => (
          <div key={stat.label} style={styles.card}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <p style={styles.cardLabel}>{stat.label}</p>
                <p style={{ ...styles.cardValue, color: stat.color }}>
                  {stat.value}
                </p>
              </div>
              <div
                style={{
                  ...styles.iconBox,
                  background: `${stat.color}22`,
                }}
              >
                <stat.icon size={22} color={stat.color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders Table */}
      <div style={styles.tableCard}>
        <h2 style={styles.tableTitle}>Commandes récentes</h2>

        {data.recentOrders.length === 0 ? (
          <p style={{ color: "#64748b", textAlign: "center", padding: "2rem" }}>
            Aucune commande pour l'instant
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {["ID", "Client", "Total", "Statut", "Date"].map((h) => (
                    <th key={h} style={styles.th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order) => {
                  const s = statusConfig[order.status];
                  return (
                    <tr key={order.id} style={styles.tr}>
                      <td style={{ ...styles.td, fontFamily: "monospace", color: "#38bdf8" }}>
                        {order.id}
                      </td>
                      <td style={styles.td}>{order.customerName}</td>
                      <td style={{ ...styles.td, fontWeight: 600 }}>
                        {order.total.toLocaleString("fr-DZ")} DA
                      </td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.badge,
                            background: `${s.color}22`,
                            color: s.color,
                            border: `1px solid ${s.color}44`,
                          }}
                        >
                          {s.label}
                        </span>
                      </td>
                      <td style={{ ...styles.td, color: "#64748b" }}>
                        {order.date}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Styles ---
const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: "2rem",
    color: "#e2e8f0",
    minHeight: "100vh",
  },
  title: {
    fontSize: "1.75rem",
    fontWeight: 700,
    color: "#f8fafc",
    marginBottom: "1.5rem",
    letterSpacing: "0.05em",
    textTransform: "uppercase",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "1rem",
    marginBottom: "2rem",
  },
  card: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(56,189,248,0.15)",
    borderRadius: "10px",
    padding: "1.25rem",
    backdropFilter: "blur(8px)",
    transition: "border-color 0.2s",
  },
  cardLabel: {
    fontSize: "0.75rem",
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: "0.5rem",
  },
  cardValue: {
    fontSize: "1.5rem",
    fontWeight: 700,
  },
  iconBox: {
    borderRadius: "8px",
    padding: "0.6rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  tableCard: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(56,189,248,0.15)",
    borderRadius: "10px",
    padding: "1.5rem",
  },
  tableTitle: {
    fontSize: "1rem",
    fontWeight: 600,
    color: "#38bdf8",
    marginBottom: "1rem",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    textAlign: "left",
    padding: "0.6rem 1rem",
    fontSize: "0.7rem",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    borderBottom: "1px solid rgba(56,189,248,0.1)",
  },
  tr: {
    borderBottom: "1px solid rgba(255,255,255,0.05)",
  },
  td: {
    padding: "0.75rem 1rem",
    fontSize: "0.875rem",
    color: "#cbd5e1",
  },
  badge: {
    padding: "0.2rem 0.6rem",
    borderRadius: "20px",
    fontSize: "0.7rem",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    gap: "1rem",
  },
  spinner: {
    width: 36,
    height: 36,
    border: "3px solid rgba(56,189,248,0.2)",
    borderTop: "3px solid #38bdf8",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
};