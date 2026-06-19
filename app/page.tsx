'use client'
import { useQuery } from '@tanstack/react-query'
import { productService } from '@/app/lib/services'
import ProductCard from '@/app/components/product/ProductCard'
import Link from 'next/link'
import { ArrowRight, Zap, Shield, Truck, Headphones, Star, TrendingUp, Package } from 'lucide-react'
import { CATEGORY_ICONS, CATEGORY_LABELS } from '@/app/lib/utils'

const CATEGORIES = ['smartphones', 'laptops', 'gaming', 'audio', 'tablets', 'cameras', 'tv', 'accessories']

export default function HomePage() {
  const { data: featuredData, isLoading: loadingFeatured } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: productService.featured,
  })

  const { data: newProducts } = useQuery({
    queryKey: ['products', 'new'],
    queryFn: () => productService.list({ limit: 4, sort: 'createdAt', order: 'desc' }),
  })

  const featured = featuredData?.data ?? []
  const newItems = newProducts?.data?.items ?? []

  return (
    <div className="animate-in">

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden min-h-[85vh] flex items-center">
        {/* Background layers */}
        <div className="absolute inset-0 bg-gradient-to-br from-steam-surface via-steam-bg to-[#0a1520]" />
        <div className="absolute inset-0" style={{
          backgroundImage: `
            radial-gradient(ellipse at 20% 60%, rgba(102,192,244,0.12) 0%, transparent 55%),
            radial-gradient(ellipse at 80% 20%, rgba(26,159,255,0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 60% 80%, rgba(102,192,244,0.05) 0%, transparent 40%)
          `,
        }} />

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(rgba(102,192,244,1) 1px, transparent 1px), linear-gradient(90deg, rgba(102,192,244,1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }} />

        {/* Floating orbs */}
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-steam-accent/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl" />

        <div className="relative container-main py-24 lg:py-32 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left — Text */}
            <div>
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-steam-accent/10 border border-steam-accent/20 rounded-full mb-6">
                <div className="w-1.5 h-1.5 bg-steam-accent rounded-full animate-pulse" />
                <span className="text-steam-accent text-xs font-semibold tracking-widest uppercase">
                  Boutique Électronique Algérie
                </span>
              </div>

              <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[0.9] tracking-tight mb-6">
                TECH DU
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-steam-accent via-blue-400 to-steam-accent bg-[length:200%] animate-pulse">
                  FUTUR
                </span>
                <span className="block text-white/90">AUJOURD&apos;HUI</span>
              </h1>

              <p className="text-steam-muted text-lg max-w-lg mb-8 leading-relaxed">
                Smartphones, laptops, gaming et bien plus —
                <span className="text-steam-text"> les meilleures marques</span> au meilleur prix, livrés partout en Algérie.
              </p>

              {/* Stats */}
              <div className="flex items-center gap-6 mb-8 pb-8 border-b border-steam-border">
                {[
                  { val: '500+', label: 'Produits' },
                  { val: '12K+', label: 'Clients' },
                  { val: '4.9★', label: 'Note' },
                ].map(s => (
                  <div key={s.label}>
                    <p className="text-steam-accent text-xl font-bold font-display">{s.val}</p>
                    <p className="text-steam-muted text-xs uppercase tracking-wider">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href="/products" className="btn-primary px-6 py-3">
                  Explorer les produits <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/products?featured=true" className="btn-secondary px-6 py-3">
                  <Zap className="w-4 h-4" /> Produits vedettes
                </Link>
              </div>
            </div>

            {/* Right — Featured visual */}
            <div className="hidden lg:flex justify-center">
              <div className="relative">
                {/* Main glow card */}
                <div className="w-80 h-80 bg-steam-card border border-steam-accent/20 rounded-3xl flex items-center justify-center shadow-glow relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-steam-accent/5 to-transparent" />
                  <span className="text-9xl">📱</span>
                  {/* Corner badge */}
                  <div className="absolute top-4 right-4 bg-steam-accent text-steam-bg text-xs font-bold px-2 py-1 rounded-full">
                    NOUVEAU
                  </div>
                </div>
                {/* Floating cards */}
                <div className="absolute -bottom-4 -left-8 bg-steam-card border border-steam-border rounded-xl p-3 shadow-card flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-400/10 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  </div>
                  <div>
                    <p className="text-white text-xs font-bold">+15%</p>
                    <p className="text-steam-muted text-[10px]">Ce mois</p>
                  </div>
                </div>
                <div className="absolute -top-4 -right-6 bg-steam-card border border-steam-border rounded-xl p-3 shadow-card flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  <div>
                    <p className="text-white text-xs font-bold">4.9/5</p>
                    <p className="text-steam-muted text-[10px]">2 400 avis</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-steam-bg to-transparent" />
      </section>

      {/* ── FEATURES BAR ─────────────────────────────────── */}
      <section className="relative bg-steam-surface border-y border-steam-border overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-steam-accent/3 via-transparent to-steam-accent/3" />
        <div className="container-main py-5 relative">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Truck,      label: 'Livraison gratuite', sub: 'Dès 10 000 DA',       color: 'text-steam-accent' },
              { icon: Shield,     label: 'Produits garantis',  sub: '100% authentiques',    color: 'text-green-400' },
              { icon: Headphones, label: 'Support 24/7',       sub: 'Toujours disponible',  color: 'text-yellow-400' },
              { icon: Zap,        label: 'Paiement sécurisé',  sub: 'Plusieurs méthodes',   color: 'text-purple-400' },
            ].map(({ icon: Icon, label, sub, color }) => (
              <div key={label} className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg bg-steam-bg flex items-center justify-center shrink-0 border border-steam-border`}>
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold leading-none">{label}</p>
                  <p className="text-steam-muted text-xs mt-0.5">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ───────────────────────────────────── */}
      <section className="container-main py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-steam-accent text-xs uppercase tracking-widest mb-1">Parcourir</p>
            <h2 className="section-title">Catégories</h2>
          </div>
          <Link href="/products" className="text-steam-accent hover:text-white transition-colors text-sm flex items-center gap-1 group">
            Tout voir <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {CATEGORIES.map((cat, i) => (
            <Link
              key={cat}
              href={`/products?category=${cat}`}
              className="group flex flex-col items-center gap-2.5 p-4 bg-steam-card border border-steam-border rounded-xl hover:border-steam-accent/50 hover:bg-steam-surface hover:shadow-glow transition-all duration-300"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <span className="text-2xl group-hover:scale-110 transition-transform duration-300">{CATEGORY_ICONS[cat]}</span>
              <span className="text-xs text-steam-muted group-hover:text-steam-accent transition-colors text-center font-medium leading-tight">
                {CATEGORY_LABELS[cat]}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── PROMO BANNER ─────────────────────────────────── */}
      <section className="container-main pb-10">
        <div className="relative overflow-hidden rounded-2xl border border-steam-accent/25 bg-steam-card">
          <div className="absolute inset-0 bg-gradient-to-r from-steam-accent/10 via-transparent to-blue-500/10" />
          <div className="absolute top-0 left-0 w-1 h-full bg-steam-accent" />
          <div className="relative flex items-center justify-between px-8 py-6 flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Zap className="w-4 h-4 text-steam-accent" />
                <span className="text-steam-accent text-xs font-semibold uppercase tracking-widest">Offre limitée</span>
              </div>
              <p className="text-white text-xl font-display font-bold">
                Jusqu'à <span className="text-steam-accent">-30%</span> sur les laptops
              </p>
              <p className="text-steam-muted text-sm mt-1">Valable jusqu'au 30 juin 2026 · Stocks limités</p>
            </div>
            <Link href="/products?category=laptops" className="btn-primary shrink-0">
              Voir les offres <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ────────────────────────────── */}
      {(loadingFeatured || featured.length > 0) && (
        <section className="container-main py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-steam-accent text-xs uppercase tracking-widest mb-1">Sélection</p>
              <h2 className="section-title flex items-center gap-2">
                <Zap className="w-5 h-5 text-steam-accent" /> Produits Vedettes
              </h2>
            </div>
            <Link href="/products?featured=true" className="text-steam-accent hover:text-white transition-colors text-sm flex items-center gap-1 group">
              Tout voir <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {loadingFeatured
              ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
              : featured.slice(0, 4).map((product, i) => (
                  <ProductCard key={product._id} product={product} index={i} />
                ))
            }
          </div>
        </section>
      )}

      {/* ── WHY US ───────────────────────────────────────── */}
      <section className="container-main py-10">
        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              icon: '🚀',
              title: 'Livraison rapide',
              desc: 'Expédition sous 24h dans toutes les wilayas d\'Algérie.',
              color: 'from-steam-accent/10',
            },
            {
              icon: '🔒',
              title: 'Paiement sécurisé',
              desc: 'Paiement à la livraison ou en ligne — 100% sécurisé.',
              color: 'from-green-500/10',
            },
            {
              icon: '🏆',
              title: 'Produits authentiques',
              desc: 'Toutes nos marques sont certifiées et garanties officiellement.',
              color: 'from-yellow-500/10',
            },
          ].map(({ icon, title, desc, color }) => (
            <div key={title} className={`relative bg-steam-card border border-steam-border rounded-xl p-6 overflow-hidden group hover:border-steam-accent/30 transition-all`}>
              <div className={`absolute inset-0 bg-gradient-to-br ${color} to-transparent opacity-0 group-hover:opacity-100 transition-opacity`} />
              <div className="relative">
                <span className="text-3xl mb-4 block">{icon}</span>
                <h3 className="text-white font-bold mb-2">{title}</h3>
                <p className="text-steam-muted text-sm leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── NEW ARRIVALS ─────────────────────────────────── */}
      {newItems.length > 0 && (
        <section className="container-main py-8 pb-20">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-steam-accent text-xs uppercase tracking-widest mb-1">Derniers arrivages</p>
              <h2 className="section-title flex items-center gap-2">
                <Package className="w-5 h-5 text-steam-accent" /> Nouveautés
              </h2>
            </div>
            <Link href="/products?sort=createdAt&order=desc" className="text-steam-accent hover:text-white transition-colors text-sm flex items-center gap-1 group">
              Tout voir <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {newItems.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        </section>
      )}

    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="bg-steam-card border border-steam-border rounded-xl overflow-hidden">
      <div className="skeleton aspect-[4/3]" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-6 w-1/2 rounded" />
      </div>
    </div>
  )
}