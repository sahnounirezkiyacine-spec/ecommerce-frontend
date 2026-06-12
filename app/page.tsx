'use client'
import { useQuery } from '@tanstack/react-query'
import { productService } from '@/app/lib/services'
import ProductCard from '@/app/components/product/ProductCard'
import Link from 'next/link'
import { ArrowRight, Zap, Shield, Truck, Headphones } from 'lucide-react'
import { CATEGORY_ICONS, CATEGORY_LABELS } from '@/app/lib/utils'

const CATEGORIES = ['smartphones', 'laptops', 'gaming', 'audio', 'tablets', 'cameras', 'tv', 'accessories']

export default function HomePage() {
  const { data: featuredData, isLoading: loadingFeatured } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: productService.featured,
  })

  const { data: newProducts } = useQuery({
    queryKey: ['products', 'new'],
    queryFn: () => productService.list({ limit: 8, sort: 'createdAt', order: 'desc' }),
  })

  const featured = featuredData?.data ?? []
  const newItems = newProducts?.data?.items ?? []

  return (
    <div className="animate-in">

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-steam-surface via-steam-bg to-steam-surface" />
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(ellipse at 30% 50%, rgba(102,192,244,0.08) 0%, transparent 60%), radial-gradient(ellipse at 70% 30%, rgba(26,159,255,0.05) 0%, transparent 50%)',
        }} />
        <div className="relative container-main py-20 lg:py-32">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-px w-12 bg-steam-accent" />
              <span className="text-steam-accent text-sm font-display tracking-widest uppercase">Boutique Électronique</span>
            </div>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-black text-white leading-none tracking-tight mb-6">
              TECH DU
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-steam-accent to-blue-400">
                FUTUR
              </span>
              <span className="block">AUJOURD&apos;HUI</span>
            </h1>
            <p className="text-steam-muted text-lg md:text-xl max-w-xl mb-8 font-light">
              Découvrez les dernières innovations technologiques. Smartphones, laptops, gaming et bien plus à prix compétitifs.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/products" className="btn-primary">
                Explorer les produits <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/products?featured=true" className="btn-secondary">
                Produits vedettes
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-steam-accent/30 to-transparent" />
      </section>

      {/* Features */}
      <section className="bg-steam-surface border-b border-steam-border">
        <div className="container-main py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Truck, label: 'Livraison gratuite', sub: 'Dès 10 000 DA' },
              { icon: Shield, label: 'Produits garantis', sub: '100% authentiques' },
              { icon: Headphones, label: 'Support 24/7', sub: 'Toujours disponible' },
              { icon: Zap, label: 'Paiement sécurisé', sub: 'Plusieurs méthodes' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-center gap-3 py-2">
                <div className="w-10 h-10 rounded bg-steam-accent/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-steam-accent" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">{label}</p>
                  <p className="text-steam-muted text-xs">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-main py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">Catégories</h2>
          <Link href="/products" className="text-steam-accent hover:text-white transition-colors text-sm flex items-center gap-1">
            Tout voir <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {CATEGORIES.map(cat => (
            <Link
              key={cat}
              href={`/products?category=${cat}`}
              className="flex flex-col items-center gap-2 p-3 bg-steam-card border border-steam-border rounded-lg hover:border-steam-accent/50 hover:bg-steam-surface transition-all group"
            >
              <span className="text-2xl">{CATEGORY_ICONS[cat]}</span>
              <span className="text-xs text-steam-muted group-hover:text-steam-accent transition-colors text-center font-medium">
                {CATEGORY_LABELS[cat]}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <section className="container-main py-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-steam-accent" />
              <h2 className="section-title">Produits Vedettes</h2>
            </div>
            <Link href="/products?featured=true" className="text-steam-accent hover:text-white transition-colors text-sm flex items-center gap-1">
              Tout voir <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {loadingFeatured
              ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
              : featured.slice(0, 8).map((product, i) => (
                  <ProductCard key={product._id} product={product} index={i} />
                ))
            }
          </div>
        </section>
      )}

      {/* New arrivals */}
      {newItems.length > 0 && (
        <section className="container-main py-8 pb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title">Nouveautés</h2>
            <Link href="/products?sort=createdAt&order=desc" className="text-steam-accent hover:text-white transition-colors text-sm flex items-center gap-1">
              Tout voir <ArrowRight className="w-4 h-4" />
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
    <div className="bg-steam-card border border-steam-border rounded-lg overflow-hidden">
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