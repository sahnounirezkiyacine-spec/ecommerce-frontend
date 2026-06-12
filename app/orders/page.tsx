'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { orderService } from '@/app/lib/services'
import { useAuthStore } from '@/app/store/authStore'
import { formatPrice, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, cn } from '@/app/lib/utils'
import { Package, ChevronRight, ShoppingBag } from 'lucide-react'
import Link from 'next/link'

export default function OrdersPage() {
  const { isAuthenticated } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) router.push('/auth/login')
  }, [isAuthenticated, router])

  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => orderService.list({ limit: 20 }),
    enabled: isAuthenticated,
  })

  const orders = data?.data?.items ?? []

  return (
    <div className="container-main py-8 animate-in max-w-3xl mx-auto">
      <h1 className="section-title mb-8">Mes commandes</h1>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-steam-card border border-steam-border rounded-xl p-6">
              <div className="skeleton h-5 w-1/3 rounded mb-3" />
              <div className="skeleton h-4 w-1/2 rounded mb-2" />
              <div className="skeleton h-4 w-1/4 rounded" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-24">
          <ShoppingBag className="w-16 h-16 mx-auto text-steam-border mb-4" />
          <h3 className="text-white text-lg font-semibold">Aucune commande</h3>
          <p className="text-steam-muted text-sm mt-2">Vous n&apos;avez pas encore passé de commande</p>
          <Link href="/products" className="btn-primary inline-flex mt-6">
            Parcourir les produits
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              href={`/orders/${order._id}`}
              className="block bg-steam-card border border-steam-border rounded-xl p-5 hover:border-steam-accent/50 transition-all group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-steam-accent/10 rounded-lg flex items-center justify-center shrink-0">
                    <Package className="w-5 h-5 text-steam-accent" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm font-mono">{order.orderNumber}</p>
                    <p className="text-steam-muted text-xs mt-0.5">{formatDate(order.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={cn('badge text-xs px-3 py-1', ORDER_STATUS_COLORS[order.status])}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                  <ChevronRight className="w-4 h-4 text-steam-muted group-hover:text-steam-accent transition-colors" />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex -space-x-2">
                  {order.items.slice(0, 4).map((item, i) => (
                    <div key={i} className="w-8 h-8 rounded bg-steam-bg border border-steam-border flex items-center justify-center text-xs text-steam-muted overflow-hidden">
                      {typeof item.product === 'object' && item.product?.thumbnail ? (
                        <img src={item.product.thumbnail} alt="" className="w-full h-full object-contain p-0.5" />
                      ) : '📦'}
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <div className="w-8 h-8 rounded bg-steam-surface border border-steam-border flex items-center justify-center text-xs text-steam-muted">
                      +{order.items.length - 4}
                    </div>
                  )}
                </div>
                <p className="text-steam-accent font-bold">{formatPrice(order.total)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}