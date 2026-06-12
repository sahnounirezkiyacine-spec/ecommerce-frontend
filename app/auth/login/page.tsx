'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { authService } from '@/app/lib/services'
import { useAuthStore } from '@/app/store/authStore'
import { useToast } from '@/app/components/ui/Toaster'
import { Eye, EyeOff, Zap, ArrowRight, Lock, Mail } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { setAuth } = useAuthStore()
  const { addToast } = useToast()
  const [showPass, setShowPass] = useState(false)

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      if (data.data) {
        setAuth(data.data.user, data.data.token)
        addToast(`Bienvenue, ${data.data.user.firstName} !`, 'success')
        router.push('/')
      }
    },
    onError: (err: any) => {
      addToast(err?.response?.data?.message ?? 'Identifiants incorrects', 'error')
    },
  })

  const form = useForm({
    defaultValues: { email: '', password: '' },
    onSubmit: async ({ value }) => {
      loginMutation.mutate(value)
    },
  })

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-in">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-steam-accent rounded flex items-center justify-center shadow-glow">
              <Zap className="w-6 h-6 text-steam-bg" />
            </div>
            <span className="font-display text-xl font-black text-white tracking-widest">
              VOLT<span className="text-steam-accent">SHOP</span>
            </span>
          </div>
          <h1 className="text-white text-2xl font-bold">Connexion</h1>
          <p className="text-steam-muted text-sm mt-2">Accédez à votre compte</p>
        </div>

        {/* Card */}
        <div className="bg-steam-card border border-steam-border rounded-xl p-8 shadow-card">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
            className="space-y-5"
          >
            {/* Email */}
            <form.Field
              name="email"
              validators={{ onChange: ({ value }) => !value ? 'Email requis' : !value.includes('@') ? 'Email invalide' : undefined }}
            >
              {(field) => (
                <div>
                  <label className="text-steam-muted text-sm font-medium mb-1.5 flex items-center gap-2">
                    <Mail className="w-4 h-4" /> Adresse email
                  </label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={field.state.value}
                    onChange={e => field.handleChange(e.target.value)}
                    className="input-field"
                    autoComplete="email"
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-red-400 text-xs mt-1">{field.state.meta.errors[0]}</p>
                  )}
                </div>
              )}
            </form.Field>

            {/* Password */}
            <form.Field
              name="password"
              validators={{ onChange: ({ value }) => !value ? 'Mot de passe requis' : undefined }}
            >
              {(field) => (
                <div>
                  <label className="text-steam-muted text-sm font-medium mb-1.5 flex items-center gap-2">
                    <Lock className="w-4 h-4" /> Mot de passe
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={field.state.value}
                      onChange={e => field.handleChange(e.target.value)}
                      className="input-field pr-10"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-steam-muted hover:text-white transition-colors"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-red-400 text-xs mt-1">{field.state.meta.errors[0]}</p>
                  )}
                </div>
              )}
            </form.Field>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="btn-primary w-full"
            >
              {loginMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-steam-bg/30 border-t-steam-bg rounded-full animate-spin" />
                  Connexion...
                </>
              ) : (
                <>Se connecter <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-steam-muted text-sm">
              Pas encore de compte ?{' '}
              <Link href="/auth/register" className="text-steam-accent hover:text-white transition-colors font-medium">
                S&apos;inscrire
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}