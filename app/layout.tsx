'use client'
import Providers from '@/app/providers'
import './globals.css'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { ThemeProvider } from 'next-themes'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import Navbar from '@/app/components/layout/Navbar'
import CartDrawer from '@/app/components/cart/CartDrawer'
import { Toaster } from '@/app/components/ui/Toaster'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { staleTime: 1000 * 60, retry: 1 },
    },
  }))

  const pathname = usePathname()
  const isAuthPage = pathname?.startsWith('/auth')

  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <QueryClientProvider client={queryClient}>
            <div className="min-h-screen bg-steam-bg">
              {!isAuthPage && <Navbar />}
              <main className={!isAuthPage ? "pt-16" : ""}>
                <Providers>
                  {children}
                </Providers>
              </main>
              {!isAuthPage && <CartDrawer />}
              <Toaster />
            </div>
            <ReactQueryDevtools initialIsOpen={false} />
          </QueryClientProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}