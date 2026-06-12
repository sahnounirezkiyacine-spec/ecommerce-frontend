'use client'
import Link from 'next/link'
import Image from 'next/image'
import { ShoppingCart, Star, Zap } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cartService } from '@/app/lib/services'
import { useAuthStore } from '@/app/store/authStore'
import { useCartStore } from '@/app/store/cartStore'
import { useToast } from '@/app/components/ui/Toaster'
import { formatPrice, cn } from '@/app/lib/utils'
import type { Product } from '@/app/types'

interface ProductCardProps {
  product: Product
  index?: number
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { isAuthenticated } = useAuthStore()
  const { openCart } = useCartStore()
  const { addToast } = useToast()
  const queryClient = useQueryClient()

  const addToCartMutation = useMutation({
    mutationFn: () => cartService.add(product._id, 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      addToast(`${product.name} ajouté au panier`, 'success')
      openCart()
    },
    onError: () => addToast('Erreur lors de l\'ajout au panier', 'error'),
  })

  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : null

  return (
    <div
      className="product-card group animate-in"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="block relative aspect-[4/3] bg-steam-bg overflow-hidden">
        <Image
          src={product.thumbnail || '/placeholder.jpg'}
          alt={product.name}
          fill
          className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
        />
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discount && (
            <span className="badge bg-red-600 text-white text-xs">-{discount}%</span>
          )}
          {product.isFeatured && (
            <span className="badge bg-steam-accent/20 text-steam-accent border border-steam-accent/30 text-xs">
              <Zap className="w-3 h-3 mr-1" /> Vedette
            </span>
          )}
          {product.stock === 0 && (
            <span className="badge bg-gray-600 text-gray-300 text-xs">Épuisé</span>
          )}
          {product.stock > 0 && product.stock <= 5 && (
            <span className="badge bg-orange-600/20 text-orange-400 border border-orange-600/30 text-xs">
              Plus que {product.stock}
            </span>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="p-4">
        <p className="text-steam-muted text-xs uppercase tracking-widest font-display mb-1">{product.brand}</p>
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-white font-semibold text-sm leading-tight line-clamp-2 hover:text-steam-accent transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        {product.ratings.count > 0 && (
          <div className="flex items-center gap-1.5 mt-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map(i => (
                <Star
                  key={i}
                  className={cn('w-3 h-3', i <= Math.round(product.ratings.average) ? 'star-filled fill-yellow-400' : 'star-empty')}
                />
              ))}
            </div>
            <span className="text-steam-muted text-xs">({product.ratings.count})</span>
          </div>
        )}

        {/* Price & Add to cart */}
        <div className="flex items-center justify-between mt-3 gap-2">
          <div>
            <p className="text-steam-accent font-bold text-base">{formatPrice(product.price)}</p>
            {product.compareAtPrice && (
              <p className="text-steam-muted text-xs line-through">{formatPrice(product.compareAtPrice)}</p>
            )}
          </div>

          {isAuthenticated ? (
            <button
              onClick={() => addToCartMutation.mutate()}
              disabled={product.stock === 0 || addToCartMutation.isPending}
              className={cn(
                'p-2.5 rounded transition-all duration-200',
                product.stock === 0
                  ? 'bg-steam-border text-steam-muted cursor-not-allowed'
                  : 'bg-steam-accent/10 border border-steam-accent/30 text-steam-accent hover:bg-steam-accent hover:text-steam-bg hover:shadow-glow'
              )}
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          ) : (
            <Link href="/auth/login" className="p-2.5 rounded bg-steam-accent/10 border border-steam-accent/30 text-steam-accent hover:bg-steam-accent hover:text-steam-bg transition-all">
              <ShoppingCart className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}