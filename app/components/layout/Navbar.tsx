'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ShoppingCart, Search, User, Moon, Sun, Menu, X, Zap, LogOut } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useAuthStore } from '@/app/store/authStore'
import { useCartStore } from '@/app/store/cartStore'
import { useQuery } from '@tanstack/react-query'
import { cartService } from '@/app/lib/services'
import { cn } from '@/app/lib/utils'

export default function Navbar() {
  const { theme, setTheme } = useTheme()
  const { isAuthenticated, user, logout } = useAuthStore()
  const { openCart, setCart, itemCount } = useCartStore()
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const { data: cartData } = useQuery({
    queryKey: ['cart'],
    queryFn: cartService.get,
    enabled: isAuthenticated,
  })

  useEffect(() => {
    if (cartData?.data) setCart(cartData.data)
  }, [cartData, setCart])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      router.push(`/products?search=${encodeURIComponent(search.trim())}`)
      setSearch('')
    }
  }

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const totalItems = cartData?.data?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  return (
    <nav className={cn(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      scrolled
        ? 'bg-steam-surface/95 backdrop-blur-md border-b border-steam-border shadow-card'
        : 'bg-steam-surface border-b border-steam-border'
    )}>
      <div className="container-main">
        <div className="flex items-center gap-4 h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <div className="w-8 h-8 bg-steam-accent rounded flex items-center justify-center group-hover:shadow-glow transition-shadow">
              <Zap className="w-5 h-5 text-steam-bg" />
            </div>
            <span className="font-display text-lg font-bold text-white tracking-widest hidden sm:block">
              VOLT<span className="text-steam-accent">SHOP</span>
            </span>
          </Link>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-4 hidden md:block">
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Rechercher un produit, une marque..."
                className="w-full bg-steam-bg border border-steam-border rounded px-4 py-2 pr-10 text-steam-text placeholder-steam-muted text-sm focus:outline-none focus:border-steam-accent transition-colors"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-steam-muted hover:text-steam-accent transition-colors">
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2 ml-auto">

            {/* Theme toggle */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 text-steam-muted hover:text-steam-accent transition-colors rounded hover:bg-steam-bg"
              aria-label="Changer de thème"
            >
              {mounted && (theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />)}
            </button>

            {/* Cart */}
            {isAuthenticated && (
              <button
                onClick={openCart}
                className="relative p-2 text-steam-muted hover:text-steam-accent transition-colors rounded hover:bg-steam-bg"
              >
                <ShoppingCart className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-steam-accent text-steam-bg text-xs font-bold rounded-full flex items-center justify-center font-mono">
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
              </button>
            )}

            {/* User menu */}
            {isAuthenticated ? (
              <div className="relative group">
                <button className="flex items-center gap-2 px-3 py-2 rounded hover:bg-steam-bg transition-colors text-steam-text hover:text-white">
                  <div className="w-7 h-7 bg-steam-accent/20 border border-steam-accent/40 rounded-full flex items-center justify-center">
                    <span className="text-steam-accent text-xs font-bold font-display">
                      {user?.firstName[0]}{user?.lastName[0]}
                    </span>
                  </div>
                  <span className="text-sm font-medium hidden lg:block">{user?.firstName}</span>
                </button>
                <div className="absolute right-0 top-full mt-1 w-48 bg-steam-surface border border-steam-border rounded-lg shadow-card opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <Link href="/profile" className="flex items-center gap-2 px-4 py-3 text-sm text-steam-text hover:text-white hover:bg-steam-bg transition-colors rounded-t-lg">
                    <User className="w-4 h-4" /> Mon profil
                  </Link>
                  <Link href="/orders" className="flex items-center gap-2 px-4 py-3 text-sm text-steam-text hover:text-white hover:bg-steam-bg transition-colors">
                    <ShoppingCart className="w-4 h-4" /> Mes commandes
                  </Link>
                  <hr className="border-steam-border" />
                  <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-400 hover:text-red-300 hover:bg-steam-bg transition-colors rounded-b-lg">
                    <LogOut className="w-4 h-4" /> Déconnexion
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/auth/login" className="text-sm text-steam-muted hover:text-white transition-colors px-3 py-2">
                  Connexion
                </Link>
                <Link href="/auth/register" className="btn-primary text-xs px-4 py-2">
                  S&apos;inscrire
                </Link>
              </div>
            )}

            {/* Mobile menu */}
            <button
              className="p-2 md:hidden text-steam-muted hover:text-white"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-steam-border pt-3">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Rechercher..."
                  className="w-full bg-steam-bg border border-steam-border rounded px-4 py-2 pr-10 text-steam-text placeholder-steam-muted text-sm focus:outline-none focus:border-steam-accent"
                />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-steam-muted">
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </nav>
  )
}