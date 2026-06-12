'use client'
import { useCartStore } from '@/app/store/cartStore'
import { cartService } from '@/app/lib/services'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { formatPrice, cn } from '@/app/lib/utils'


export default function CartDrawer() {
  const { cart, isOpen, closeCart } = useCartStore()
  const queryClient = useQueryClient()

  const updateMutation = useMutation({
    mutationFn: ({ productId, qty }: { productId: string; qty: number }) =>
      cartService.update(productId, qty),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  })

  const removeMutation = useMutation({
    mutationFn: (productId: string) => cartService.remove(productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  })

  const total = cart?.items.reduce((sum, item) => sum + item.priceAtTime * item.quantity, 0) ?? 0
  const itemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  return (
    <>
      {/* Overlay */}
      <div
        className={cn(
          'fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={closeCart}
      />

      {/* Drawer */}
      <div className={cn(
        'fixed right-0 top-0 h-full w-full max-w-md bg-steam-surface border-l border-steam-border z-50',
        'flex flex-col transition-transform duration-300 shadow-card',
        isOpen ? 'translate-x-0' : 'translate-x-full'
      )}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-steam-border">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-steam-accent" />
            <h2 className="font-display text-white font-bold tracking-wide">
              PANIER
              {itemCount > 0 && (
                <span className="ml-2 text-steam-accent text-sm">({itemCount})</span>
              )}
            </h2>
          </div>
          <button onClick={closeCart} className="p-2 text-steam-muted hover:text-white transition-colors rounded hover:bg-steam-bg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {!cart || cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <ShoppingBag className="w-16 h-16 text-steam-border mb-4" />
              <p className="text-steam-muted text-lg font-medium">Votre panier est vide</p>
              <p className="text-steam-muted text-sm mt-1">Ajoutez des produits pour commencer</p>
              <button onClick={closeCart} className="mt-6 btn-primary text-sm">
                Parcourir les produits
              </button>
            </div>
          ) : (
            cart.items.map((item) => (
              <div key={item.product._id} className="flex gap-4 p-4 bg-steam-bg rounded-lg border border-steam-border hover:border-steam-accent/30 transition-colors">
                <div className="relative w-16 h-16 rounded shrink-0 overflow-hidden bg-steam-surface">
                  <Image
                    src={item.product.thumbnail || '/placeholder.jpg'}
                    alt={item.product.name}
                    fill
                    className="object-contain p-1"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium line-clamp-1">{item.product.name}</p>
                  <p className="text-steam-muted text-xs mt-0.5">{item.product.brand}</p>
                  <p className="text-steam-accent font-bold text-sm mt-1">
                    {formatPrice(item.priceAtTime)}
                  </p>

                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center gap-2 bg-steam-surface rounded border border-steam-border">
                      <button
                        onClick={() => {
                          if (item.quantity === 1) removeMutation.mutate(item.product._id)
                          else updateMutation.mutate({ productId: item.product._id, qty: item.quantity - 1 })
                        }}
                        className="p-1 text-steam-muted hover:text-white transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-white text-sm w-6 text-center font-mono">{item.quantity}</span>
                      <button
                        onClick={() => updateMutation.mutate({ productId: item.product._id, qty: item.quantity + 1 })}
                        className="p-1 text-steam-muted hover:text-white transition-colors"
                        disabled={item.quantity >= item.product.stock}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeMutation.mutate(item.product._id)}
                      className="p-1 text-steam-muted hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-white font-bold text-sm">
                    {formatPrice(item.priceAtTime * item.quantity)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart && cart.items.length > 0 && (
          <div className="border-t border-steam-border px-6 py-4 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-steam-muted">
                <span>Sous-total</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-steam-muted">
                <span>Livraison</span>
                <span>{total >= 10000 ? 'Gratuite' : formatPrice(500)}</span>
              </div>
              <div className="flex justify-between text-steam-muted">
                <span>TVA (19%)</span>
                <span>{formatPrice(Math.round(total * 0.19))}</span>
              </div>
              <hr className="border-steam-border" />
              <div className="flex justify-between text-white font-bold text-base">
                <span>Total</span>
                <span className="text-steam-accent">
                  {formatPrice(total + (total >= 10000 ? 0 : 500) + Math.round(total * 0.19))}
                </span>
              </div>
            </div>
            <Link href="/checkout" onClick={closeCart} className="btn-primary w-full justify-center">
              Passer la commande <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </>
  )
}