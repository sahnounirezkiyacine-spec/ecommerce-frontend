'use client'
import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { productService } from '@/app/lib/services'
import ProductCard from '@/app/components/product/ProductCard'
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { CATEGORY_LABELS, CATEGORY_ICONS } from '@/app/lib/utils'

const CATEGORIES = ['smartphones', 'laptops', 'tablets', 'accessories', 'audio', 'gaming', 'cameras', 'tv', 'components', 'other']
const SORT_OPTIONS = [
  { value: 'createdAt-desc', label: 'Plus récents' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' },
  { value: 'ratings.average-desc', label: 'Mieux notés' },
]

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [category, setCategory] = useState(searchParams.get('category') ?? '')
  const [sort, setSort] = useState('createdAt-desc')
  const [page, setPage] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const [sortField, sortOrder] = sort.split('-') as [string, 'asc' | 'desc']

  const { data, isLoading } = useQuery({
    queryKey: ['products', { search, category, sort, page }],
    queryFn: () => productService.list({
      search: search || undefined,
      category: category || undefined,
      sort: sortField,
      order: sortOrder,
      page,
      limit: 16,
    }),
  })

  const products = data?.data?.items ?? []
  const totalPages = data?.data?.totalPages ?? 1
  const total = data?.data?.total ?? 0

  useEffect(() => {
    setPage(1)
  }, [search, category, sort])

  useEffect(() => {
    const s = searchParams.get('search')
    const c = searchParams.get('category')
    if (s) setSearch(s)
    if (c) setCategory(c)
  }, [searchParams])

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    setSort('createdAt-desc')
    setPage(1)
  }

  const hasFilters = search || category

  return (
    <div className="container-main py-8 animate-in">

      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-8">
        <div>
          <h1 className="section-title">Produits</h1>
          {!isLoading && (
            <p className="text-steam-muted text-sm mt-1">
              {total} produit{total > 1 ? 's' : ''} trouvé{total > 1 ? 's' : ''}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Search */}
          <div className="relative flex-1 md:w-72">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher..."
              className="input-field pr-10 py-2 text-sm"
            />
            {search ? (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-steam-muted hover:text-white">
                <X className="w-4 h-4" />
              </button>
            ) : (
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steam-muted" />
            )}
          </div>
          {/* Sort */}
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="input-field py-2 text-sm w-auto"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {/* Filter toggle mobile */}
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`p-2.5 rounded border transition-colors md:hidden ${filtersOpen ? 'border-steam-accent text-steam-accent bg-steam-accent/10' : 'border-steam-border text-steam-muted hover:text-white'}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar categories */}
        <aside className={`w-52 shrink-0 ${filtersOpen ? 'block' : 'hidden md:block'}`}>
          <div className="bg-steam-card border border-steam-border rounded-lg p-4 sticky top-20">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white text-sm font-semibold font-display tracking-wider uppercase">Catégories</h3>
              {hasFilters && (
                <button onClick={clearFilters} className="text-steam-muted hover:text-red-400 text-xs transition-colors">
                  Réinitialiser
                </button>
              )}
            </div>
            <div className="space-y-1">
              <button
                onClick={() => setCategory('')}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors ${!category ? 'bg-steam-accent text-steam-bg font-semibold' : 'text-steam-muted hover:text-white hover:bg-steam-bg'}`}
              >
                Toutes les catégories
              </button>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(category === cat ? '' : cat)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors ${category === cat ? 'bg-steam-accent text-steam-bg font-semibold' : 'text-steam-muted hover:text-white hover:bg-steam-bg'}`}
                >
                  <span>{CATEGORY_ICONS[cat]}</span>
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Products grid */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-steam-card border border-steam-border rounded-lg overflow-hidden">
                  <div className="skeleton aspect-[4/3]" />
                  <div className="p-4 space-y-3">
                    <div className="skeleton h-3 w-1/3 rounded" />
                    <div className="skeleton h-4 w-full rounded" />
                    <div className="skeleton h-6 w-1/2 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-20 h-20 rounded-full bg-steam-surface border border-steam-border flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-steam-border" />
              </div>
              <h3 className="text-white text-lg font-semibold">Aucun produit trouvé</h3>
              <p className="text-steam-muted text-sm mt-2">Essayez de modifier vos filtres</p>
              <button onClick={clearFilters} className="mt-4 btn-secondary text-sm">
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((product, i) => (
                  <ProductCard key={product._id} product={product} index={i} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded border border-steam-border text-steam-muted hover:text-white hover:border-steam-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                    .map((p, idx, arr) => (
                      <>
                        {idx > 0 && arr[idx - 1] !== p - 1 && (
                          <span key={`dots-${p}`} className="text-steam-muted px-1">…</span>
                        )}
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`w-9 h-9 rounded text-sm font-mono transition-colors ${p === page ? 'bg-steam-accent text-steam-bg font-bold' : 'border border-steam-border text-steam-muted hover:text-white hover:border-steam-accent'}`}
                        >
                          {p}
                        </button>
                      </>
                    ))
                  }
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded border border-steam-border text-steam-muted hover:text-white hover:border-steam-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}