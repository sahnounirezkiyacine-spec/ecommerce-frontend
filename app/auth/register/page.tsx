'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { authService } from '@/app/lib/services'
import { useAuthStore } from '@/app/store/authStore'
import { useToast } from '@/app/components/ui/Toaster'
import { Eye, EyeOff, Zap, ArrowRight, User, Mail, Lock, Phone } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const { setAuth } = useAuthStore()
  const { addToast } = useToast()
  const [showPass, setShowPass] = useState(false)

  const registerMutation = useMutation({
    mutationFn: authService.register,
    onSuccess: (data) => {
      if (data.data) {
        setAuth(data.data.user, data.data.token)
        addToast(`Bienvenue, ${data.data.user.firstName} !`, 'success')
        router.push('/')
      }
    },
    onError: (err: any) => {
      addToast(err?.response?.data?.message ?? 'Erreur lors de l\'inscription', 'error')
    },
  })

  const form = useForm({
    defaultValues: { firstName: '', lastName: '', email: '', password: '', phone: '' },
    onSubmit: async ({ value }) => {
      registerMutation.mutate(value)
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
          <h1 className="text-white text-2xl font-bold">Créer un compte</h1>
          <p className="text-steam-muted text-sm mt-2">Rejoignez VoltShop dès aujourd&apos;hui</p>
        </div>

        <div className="bg-steam-card border border-steam-border rounded-xl p-8 shadow-card">
          <form
            onSubmit={(e) => { e.preventDefault(); form.handleSubmit() }}
            className="space-y-4"
          >
            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <form.Field name="firstName" validators={{ onChange: ({ value }) => !value ? 'Requis' : value.length < 2 ? 'Min 2 car.' : undefined }}>
                {(field) => (
                  <div>
                    <label className="text-steam-muted text-sm font-medium mb-1.5 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" /> Prénom
                    </label>
                    <input
                      placeholder="Yacine"
                      value={field.state.value}
                      onChange={e => field.handleChange(e.target.value)}
                      className="input-field"
                    />
                    {field.state.meta.errors.length > 0 && (
                      <p className="text-red-400 text-xs mt-1">{field.state.meta.errors[0]}</p>
                    )}
                  </div>
                )}
              </form.Field>
              <form.Field name="lastName" validators={{ onChange: ({ value }) => !value ? 'Requis' : undefined }}>
                {(field) => (
                  <div>
                    <label className="text-steam-muted text-sm font-medium mb-1.5">Nom</label>
                    <input
                      placeholder="Benali"
                      value={field.state.value}
                      onChange={e => field.handleChange(e.target.value)}
                      className="input-field"
                    />
                    {field.state.meta.errors.length > 0 && (
                      <p className="text-red-400 text-xs mt-1">{field.state.meta.errors[0]}</p>
                    )}
                  </div>
                )}
              </form.Field>
            </div>

            {/* Email */}
            <form.Field name="email" validators={{ onChange: ({ value }) => !value ? 'Requis' : !value.includes('@') ? 'Email invalide' : undefined }}>
              {(field) => (
                <div>
                  <label className="text-steam-muted text-sm font-medium mb-1.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> Email
                  </label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={field.state.value}
                    onChange={e => field.handleChange(e.target.value)}
                    className="input-field"
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-red-400 text-xs mt-1">{field.state.meta.errors[0]}</p>
                  )}
                </div>
              )}
            </form.Field>

            {/* Phone */}
            <form.Field name="phone">
              {(field) => (
                <div>
                  <label className="text-steam-muted text-sm font-medium mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" /> Téléphone (optionnel)
                  </label>
                  <input
                    type="tel"
                    placeholder="05 55 12 34 56"
                    value={field.state.value}
                    onChange={e => field.handleChange(e.target.value)}
                    className="input-field"
                  />
                </div>
              )}
            </form.Field>

            {/* Password */}
            <form.Field
              name="password"
              validators={{
                onChange: ({ value }) =>
                  !value ? 'Requis'
                    : value.length < 8 ? 'Min 8 caractères'
                      : !/[A-Z]/.test(value) ? 'Au moins une majuscule'
                        : !/[0-9]/.test(value) ? 'Au moins un chiffre'
                          : undefined
              }}
            >
              {(field) => (
                <div>
                  <label className="text-steam-muted text-sm font-medium mb-1.5 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" /> Mot de passe
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={field.state.value}
                      onChange={e => field.handleChange(e.target.value)}
                      className="input-field pr-10"
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-steam-muted hover:text-white transition-colors">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-red-400 text-xs mt-1">{field.state.meta.errors[0]}</p>
                  )}
                  <p className="text-steam-muted text-xs mt-1">8+ car. avec majuscule et chiffre</p>
                </div>
              )}
            </form.Field>

            <button type="submit" disabled={registerMutation.isPending} className="btn-primary w-full mt-2">
              {registerMutation.isPending ? (
                <><div className="w-4 h-4 border-2 border-steam-bg/30 border-t-steam-bg rounded-full animate-spin" /> Inscription...</>
              ) : (
                <>Créer mon compte <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-steam-muted text-sm">
              Déjà un compte ?{' '}
              <Link href="/auth/login" className="text-steam-accent hover:text-white transition-colors font-medium">
                Se connecter
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}