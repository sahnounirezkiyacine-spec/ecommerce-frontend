'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import Navbar from '@/app/components/layout/Navbar'
import CartDrawer from '@/app/components/cart/CartDrawer'
import { Toaster } from '@/app/components/ui/Toaster'

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { staleTime: 1000 * 60, retry: 1 },
    },
  }))

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-steam-bg">
        <Navbar />
        <main className="pt-16">
          {children}
        </main>
        <CartDrawer />
        <Toaster />
      </div>
    </QueryClientProvider>
  )
}