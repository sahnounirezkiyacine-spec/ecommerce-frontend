'use client'
import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productService, cartService } from '@/app/lib/services'
import { useAuthStore } from '@/app/store/authStore'
import { useCartStore } from '@/app/store/cartStore'
import { useToast } from '@/app/components/ui/Toaster'
import StarRating from '@/app/components/product/StarRating'
import Image from 'next/image'
import Link from 'next/link'
import {
  ShoppingCart, Package, ChevronLeft, Check, Star,
  Zap, Shield, Truck, RotateCcw
} from 'lucide-react'
import { formatPrice, formatDate, CATEGORY_LABELS, cn } from '@/app/lib/utils'

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { isAuthenticated } = useAuthStore()
  const { openCart } = useCartStore()
  const { addToast } = useToast()
  const queryClient = useQueryClient()

  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' })
  const [showReviewForm, setShowReviewForm] = useState(false)

  const { data, isLoading, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productService.bySlug(slug),
  })

  const product = data?.data?.product
  const reviews = data?.data?.reviews ?? []

  const addToCartMutation = useMutation({
    mutationFn: () => cartService.add(product!._id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      addToast(`${product?.name} ajouté au panier`, 'success')
      openCart()
    },
    onError: (err: any) => addToast(err?.response?.data?.message ?? 'Erreur', 'error'),
  })

  const reviewMutation = useMutation({
    mutationFn: () => productService.createReview(slug, reviewForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product', slug] })
      addToast('Avis publié !', 'success')
      setShowReviewForm(false)
      setReviewForm({ rating: 5, title: '', comment: '' })
    },
    onError: (err: any) => addToast(err?.response?.data?.message ?? 'Erreur', 'error'),
  })

  if (isLoading) return <ProductDetailSkeleton />
  if (error || !product) return (
    <div className="container-main py-20 text-center">
      <p className="text-steam-muted">Produit introuvable</p>
      <Link href="/products" className="btn-primary mt-4 inline-flex">Retour aux produits</Link>
    </div>
  )

  const allImages = [product.thumbnail, ...product.images.filter(img => img !== product.thumbnail)]
  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : null

  return (
    <div className="container-main py-8 animate-in">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-steam-muted mb-6">
        <Link href="/" className="hover:text-steam-accent transition-colors">Accueil</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-steam-accent transition-colors">Produits</Link>
        <span>/</span>
        <Link href={`/products?category=${product.category}`} className="hover:text-steam-accent transition-colors">
          {CATEGORY_LABELS[product.category]}
        </Link>
        <span>/</span>
        <span className="text-steam-text line-clamp-1">{product.name}</span>
      </div>

      <div className="grid lg:grid-cols-2 gap-10 mb-16">

        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-square bg-steam-surface border border-steam-border rounded-xl overflow-hidden">
            <Image
              src={allImages[selectedImage] || '/placeholder.jpg'}
              alt={product.name}
              fill
              className="object-contain p-8"
            />
            {discount && (
              <div className="absolute top-4 left-4 bg-red-600 text-white text-sm font-bold px-3 py-1 rounded">
                -{discount}%
              </div>
            )}
            {product.isFeatured && (
              <div className="absolute top-4 right-4 bg-steam-accent/20 border border-steam-accent/40 text-steam-accent text-xs font-display px-2 py-1 rounded flex items-center gap-1">
                <Zap className="w-3 h-3" /> VEDETTE
              </div>
            )}
          </div>
          {allImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {allImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={cn(
                    'relative w-16 h-16 shrink-0 rounded-lg overflow-hidden border-2 transition-colors',
                    selectedImage === i ? 'border-steam-accent' : 'border-steam-border hover:border-steam-accent/50'
                  )}
                >
                  <Image src={img} alt="" fill className="object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-5">
          <div>
            <p className="text-steam-accent text-sm font-display tracking-widest uppercase">{product.brand}</p>
            <h1 className="text-white text-2xl md:text-3xl font-bold mt-1 leading-tight">{product.name}</h1>
            <div className="flex items-center gap-3 mt-2">
              <StarRating rating={product.ratings.average} count={product.ratings.count} size="sm" />
              <span className="text-steam-muted text-xs">SKU: {product.sku}</span>
            </div>
          </div>

          <hr className="border-steam-border" />

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-steam-accent text-3xl font-bold font-display">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="text-steam-muted text-lg line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
            {discount && (
              <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded text-sm font-semibold">
                Économisez {discount}%
              </span>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2">
            {product.stock > 0 ? (
              <>
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-green-400 text-sm font-medium">
                  En stock {product.stock <= 5 && `— Plus que ${product.stock} !`}
                </span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 rounded-full bg-red-400" />
                <span className="text-red-400 text-sm font-medium">Épuisé</span>
              </>
            )}
          </div>

          <p className="text-steam-muted text-sm leading-relaxed">{product.shortDescription}</p>

          {/* Quantity + Add to cart */}
          {product.stock > 0 && (
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-steam-border rounded overflow-hidden">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-3 py-3 text-steam-muted hover:text-white hover:bg-steam-bg transition-colors text-lg font-bold"
                >
                  −
                </button>
                <span className="px-4 py-3 text-white font-mono text-base bg-steam-surface min-w-[48px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  className="px-3 py-3 text-steam-muted hover:text-white hover:bg-steam-bg transition-colors text-lg font-bold"
                >
                  +
                </button>
              </div>

              {isAuthenticated ? (
                <button
                  onClick={() => addToCartMutation.mutate()}
                  disabled={addToCartMutation.isPending}
                  className="btn-primary flex-1"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {addToCartMutation.isPending ? 'Ajout...' : 'Ajouter au panier'}
                </button>
              ) : (
                <Link href="/auth/login" className="btn-primary flex-1 justify-center">
                  <ShoppingCart className="w-4 h-4" />
                  Se connecter pour acheter
                </Link>
              )}
            </div>
          )}

          {/* Guarantees */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              { icon: Truck, label: 'Livraison gratuite', sub: 'Dès 10 000 DA' },
              { icon: Shield, label: 'Produit garanti', sub: 'Authentique' },
              { icon: RotateCcw, label: 'Retours faciles', sub: 'Sous 30 jours' },
              { icon: Package, label: 'Emballage soigné', sub: 'Protection maximale' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-center gap-2 p-3 bg-steam-surface rounded-lg border border-steam-border">
                <Icon className="w-4 h-4 text-steam-accent shrink-0" />
                <div>
                  <p className="text-white text-xs font-medium">{label}</p>
                  <p className="text-steam-muted text-xs">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Description + Specs */}
      <div className="grid lg:grid-cols-2 gap-8 mb-16">
        <div>
          <h2 className="section-title mb-4 text-xl">Description</h2>
          <div className="prose prose-invert max-w-none">
            <p className="text-steam-muted leading-relaxed whitespace-pre-line">{product.description}</p>
          </div>
          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {product.tags.map(tag => (
                <span key={tag} className="px-3 py-1 bg-steam-surface border border-steam-border rounded-full text-xs text-steam-muted">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {Object.keys(product.specifications).length > 0 && (
          <div>
            <h2 className="section-title mb-4 text-xl">Caractéristiques</h2>
            <div className="bg-steam-card border border-steam-border rounded-lg overflow-hidden">
              {Object.entries(product.specifications).map(([key, value], i) => (
                <div key={key} className={cn('flex px-4 py-3 text-sm', i % 2 === 0 ? 'bg-steam-bg/30' : '')}>
                  <span className="text-steam-muted w-1/2 font-medium">{key}</span>
                  <span className="text-white w-1/2">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Reviews */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">Avis clients ({reviews.length})</h2>
          {isAuthenticated && !showReviewForm && (
            <button onClick={() => setShowReviewForm(true)} className="btn-secondary text-sm">
              Écrire un avis
            </button>
          )}
        </div>

        {/* Review form */}
        {showReviewForm && (
          <div className="bg-steam-card border border-steam-border rounded-xl p-6 mb-6 animate-in">
            <h3 className="text-white font-semibold mb-4">Votre avis</h3>
            <div className="space-y-4">
              <div>
                <label className="text-steam-muted text-sm mb-2 block">Note</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(i => (
                    <button key={i} onClick={() => setReviewForm(f => ({ ...f, rating: i }))}>
                      <Star className={cn('w-7 h-7 transition-colors', i <= reviewForm.rating ? 'text-yellow-400 fill-yellow-400' : 'text-steam-border hover:text-yellow-400')} />
                    </button>
                  ))}
                </div>
              </div>
              <input
                placeholder="Titre de l'avis"
                value={reviewForm.title}
                onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))}
                className="input-field"
              />
              <textarea
                placeholder="Votre commentaire (min. 10 caractères)"
                value={reviewForm.comment}
                onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                className="input-field min-h-[100px] resize-none"
                rows={4}
              />
              <div className="flex gap-3">
                <button onClick={() => reviewMutation.mutate()} disabled={reviewMutation.isPending || !reviewForm.title || reviewForm.comment.length < 10} className="btn-primary">
                  {reviewMutation.isPending ? 'Publication...' : 'Publier'}
                </button>
                <button onClick={() => setShowReviewForm(false)} className="btn-secondary">Annuler</button>
              </div>
            </div>
          </div>
        )}

        {/* Reviews list */}
        {reviews.length === 0 ? (
          <div className="text-center py-12 text-steam-muted">
            <Star className="w-12 h-12 mx-auto mb-3 text-steam-border" />
            <p>Aucun avis pour ce produit</p>
            <p className="text-sm mt-1">Soyez le premier à donner votre avis !</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review._id} className="bg-steam-card border border-steam-border rounded-xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-steam-accent/10 border border-steam-accent/30 flex items-center justify-center">
                      <span className="text-steam-accent text-xs font-bold font-display">
                        {review.user.firstName[0]}{review.user.lastName[0]}
                      </span>
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{review.user.firstName} {review.user.lastName}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <StarRating rating={review.rating} size="sm" />
                        {review.isVerifiedPurchase && (
                          <span className="flex items-center gap-1 text-xs text-green-400">
                            <Check className="w-3 h-3" /> Achat vérifié
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-steam-muted text-xs shrink-0">{formatDate(review.createdAt)}</span>
                </div>
                <h4 className="text-white font-semibold mt-3 text-sm">{review.title}</h4>
                <p className="text-steam-muted text-sm mt-1 leading-relaxed">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ProductDetailSkeleton() {
  return (
    <div className="container-main py-8">
      <div className="grid lg:grid-cols-2 gap-10">
        <div className="space-y-4">
          <div className="skeleton aspect-square rounded-xl" />
          <div className="flex gap-2">
            {[1, 2, 3].map(i => <div key={i} className="skeleton w-16 h-16 rounded-lg" />)}
          </div>
        </div>
        <div className="space-y-4">
          <div className="skeleton h-4 w-1/4 rounded" />
          <div className="skeleton h-8 w-3/4 rounded" />
          <div className="skeleton h-4 w-1/3 rounded" />
          <div className="skeleton h-10 w-1/2 rounded" />
          <div className="skeleton h-20 w-full rounded" />
          <div className="skeleton h-12 w-full rounded" />
        </div>
      </div>
    </div>
  )
}