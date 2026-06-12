"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/app/store/authStore";
import {
  LayoutDashboard, Package, ShoppingCart, Users, LogOut, Zap,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Produits",  href: "/admin/products",  icon: Package },
  { label: "Commandes", href: "/admin/orders",    icon: ShoppingCart },
  { label: "Utilisateurs", href: "/admin/users",  icon: Users },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  // Attendre que Zustand soit hydraté depuis localStorage
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return; // Ne pas rediriger avant l'hydration
    if (!user || user.role !== "admin") {
      router.push("/auth/login");
    }
  }, [user, router, mounted]);

  // Afficher rien pendant l'hydration
  if (!mounted) return null;
  if (!user || user.role !== "admin") return null;

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/auth/login");
  }

  return (
    <div style={styles.wrapper}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        {/* Logo */}
        <div style={styles.logo}>
          <Zap size={20} color="#38bdf8" />
          <span style={styles.logoText}>
            VOLT<span style={{ color: "#38bdf8" }}>ADMIN</span>
          </span>
        </div>

        {/* Nav */}
        <nav style={styles.nav}>
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={active ? styles.navItemActive : styles.navItem}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
                {active && <div style={styles.activeBar} />}
              </Link>
            );
          })}
        </nav>

        {/* User info */}
        <div style={styles.userInfo}>
          <div style={styles.userAvatar}>
            {user.firstName?.charAt(0).toUpperCase() ?? "A"}
          </div>
          <div>
            <p style={styles.userName}>{user.firstName} {user.lastName}</p>
            <p style={styles.userRole}>Admin</p>
          </div>
        </div>

        {/* Logout */}
        <button style={styles.logout} onClick={handleLogout}>
          <LogOut size={16} />
          <span>Déconnexion</span>
        </button>
      </aside>

      {/* Main content */}
      <main style={styles.main}>{children}</main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: "flex",
    minHeight: "100vh",
    background: "#0f172a",
    fontFamily: "GeistMono, monospace",
  },
  sidebar: {
    width: "220px",
    background: "rgba(255,255,255,0.03)",
    borderRight: "1px solid rgba(56,189,248,0.12)",
    display: "flex",
    flexDirection: "column",
    padding: "1.5rem 1rem",
    gap: "0.5rem",
    position: "fixed",
    top: 0,
    left: 0,
    height: "100vh",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    marginBottom: "2rem",
    padding: "0 0.5rem",
  },
  logoText: {
    fontWeight: 700,
    fontSize: "1rem",
    color: "#f8fafc",
    letterSpacing: "0.1em",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
    flex: 1,
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.7rem 0.75rem",
    borderRadius: "8px",
    color: "#94a3b8",
    textDecoration: "none",
    fontSize: "0.85rem",
    position: "relative",
    transition: "all 0.15s",
  },
  navItemActive: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.7rem 0.75rem",
    borderRadius: "8px",
    color: "#38bdf8",
    textDecoration: "none",
    fontSize: "0.85rem",
    background: "rgba(56,189,248,0.08)",
    border: "1px solid rgba(56,189,248,0.2)",
    position: "relative",
    fontWeight: 600,
  },
  activeBar: {
    position: "absolute",
    right: 0,
    top: "50%",
    transform: "translateY(-50%)",
    width: "3px",
    height: "60%",
    background: "#38bdf8",
    borderRadius: "3px 0 0 3px",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.75rem",
    background: "rgba(255,255,255,0.03)",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.06)",
    marginTop: "auto",
    marginBottom: "0.5rem",
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "rgba(56,189,248,0.2)",
    border: "1px solid rgba(56,189,248,0.4)",
    color: "#38bdf8",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: "0.85rem",
    flexShrink: 0,
  },
  userName: {
    color: "#f1f5f9",
    fontSize: "0.8rem",
    fontWeight: 600,
    margin: 0,
  },
  userRole: {
    color: "#38bdf8",
    fontSize: "0.7rem",
    margin: 0,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  logout: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.7rem 0.75rem",
    border: "1px solid rgba(239,68,68,0.3)",
    borderRadius: "8px",
    background: "transparent",
    color: "#ef4444",
    fontSize: "0.8rem",
    cursor: "pointer",
  },
  main: {
    flex: 1,
    marginLeft: "220px",
    overflowY: "auto",
  },
};