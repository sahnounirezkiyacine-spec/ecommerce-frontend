'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import Navbar from '@/app/components/layout/Navbar'
import CartDrawer from '@/app/components/cart/CartDrawer'
import { Toaster } from '@/app/components/ui/Toaster'

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { staleTime: 1000 * 60, retry: 1 },
    },
  }))

  const pathname = usePathname()

  // Pages où la Navbar ne doit PAS apparaître
  const hideNavbar = pathname.startsWith('/auth') || pathname.startsWith('/admin')

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-steam-bg">
        {!hideNavbar && <Navbar />}
        <main className={!hideNavbar ? 'pt-16' : ''}>
          {children}
        </main>
        {!hideNavbar && <CartDrawer />}
        <Toaster />
      </div>
    </QueryClientProvider>
  )
}