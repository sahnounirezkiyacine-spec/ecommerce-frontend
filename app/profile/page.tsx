'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from '@tanstack/react-form'
import { authService, userService } from '@/app/lib/services'
import { useAuthStore } from '@/app/store/authStore'
import { useToast } from '@/app/components/ui/Toaster'
import { User, Mail, Phone, Lock, MapPin, LogOut, Shield } from 'lucide-react'

export default function ProfilePage() {
  const { isAuthenticated, user, setAuth, logout } = useAuthStore()
  const { addToast } = useToast()
  const router = useRouter()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!isAuthenticated) router.push('/auth/login')
  }, [isAuthenticated, router])

  const updateMutation = useMutation({
    mutationFn: userService.updateProfile,
    onSuccess: (data) => {
      if (data.data && user) {
        setAuth(data.data, localStorage.getItem('token') ?? '')
        addToast('Profil mis à jour', 'success')
      }
    },
    onError: () => addToast('Erreur lors de la mise à jour', 'error'),
  })

  const passwordMutation = useMutation({
    mutationFn: userService.changePassword,
    onSuccess: () => addToast('Mot de passe modifié', 'success'),
    onError: (err: any) => addToast(err?.response?.data?.message ?? 'Erreur', 'error'),
  })

  const profileForm = useForm({
    defaultValues: { firstName: user?.firstName ?? '', lastName: user?.lastName ?? '', phone: user?.phone ?? '' },
    onSubmit: async ({ value }) => updateMutation.mutate(value),
  })

  const passwordForm = useForm({
    defaultValues: { currentPassword: '', newPassword: '' },
    onSubmit: async ({ value }) => {
      passwordMutation.mutate(value)
      passwordForm.reset()
    },
  })

  if (!isAuthenticated || !user) return null

  return (
    <div className="container-main py-8 animate-in">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-steam-accent/10 border-2 border-steam-accent/30 rounded-full flex items-center justify-center">
            <span className="text-steam-accent text-xl font-display font-bold">
              {user.firstName[0]}{user.lastName[0]}
            </span>
          </div>
          <div>
            <h1 className="text-white text-2xl font-bold">{user.firstName} {user.lastName}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Mail className="w-3.5 h-3.5 text-steam-muted" />
              <p className="text-steam-muted text-sm">{user.email}</p>
              {user.role === 'admin' && (
                <span className="flex items-center gap-1 text-xs bg-steam-accent/10 border border-steam-accent/30 text-steam-accent px-2 py-0.5 rounded-full">
                  <Shield className="w-3 h-3" /> Admin
                </span>
              )}
            </div>
          </div>
          <button onClick={() => { logout(); router.push('/') }} className="ml-auto flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors text-sm">
            <LogOut className="w-4 h-4" /> Déconnexion
          </button>
        </div>

        <div className="space-y-6">

          {/* Informations personnelles */}
          <div className="bg-steam-card border border-steam-border rounded-xl p-6">
            <h2 className="text-white font-semibold mb-5 flex items-center gap-2">
              <User className="w-4 h-4 text-steam-accent" /> Informations personnelles
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); profileForm.handleSubmit() }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <profileForm.Field name="firstName">
                  {(field) => (
                    <div>
                      <label className="text-steam-muted text-sm mb-1.5 block">Prénom</label>
                      <input
                        value={field.state.value}
                        onChange={e => field.handleChange(e.target.value)}
                        className="input-field"
                      />
                    </div>
                  )}
                </profileForm.Field>
                <profileForm.Field name="lastName">
                  {(field) => (
                    <div>
                      <label className="text-steam-muted text-sm mb-1.5 block">Nom</label>
                      <input
                        value={field.state.value}
                        onChange={e => field.handleChange(e.target.value)}
                        className="input-field"
                      />
                    </div>
                  )}
                </profileForm.Field>
              </div>
              <profileForm.Field name="phone">
                {(field) => (
                  <div>
                    <label className="text-steam-muted text-sm mb-1.5 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" /> Téléphone
                    </label>
                    <input
                      type="tel"
                      value={field.state.value}
                      onChange={e => field.handleChange(e.target.value)}
                      className="input-field"
                      placeholder="05 55 12 34 56"
                    />
                  </div>
                )}
              </profileForm.Field>
              <div className="pt-1">
                <label className="text-steam-muted text-sm mb-1.5 block">Email (non modifiable)</label>
                <input value={user.email} disabled className="input-field opacity-50 cursor-not-allowed" />
              </div>
              <button type="submit" disabled={updateMutation.isPending} className="btn-primary">
                {updateMutation.isPending ? 'Sauvegarde...' : 'Sauvegarder'}
              </button>
            </form>
          </div>

          {/* Mot de passe */}
          <div className="bg-steam-card border border-steam-border rounded-xl p-6">
            <h2 className="text-white font-semibold mb-5 flex items-center gap-2">
              <Lock className="w-4 h-4 text-steam-accent" /> Changer le mot de passe
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); passwordForm.handleSubmit() }} className="space-y-4">
              <passwordForm.Field name="currentPassword">
                {(field) => (
                  <div>
                    <label className="text-steam-muted text-sm mb-1.5 block">Mot de passe actuel</label>
                    <input
                      type="password"
                      value={field.state.value}
                      onChange={e => field.handleChange(e.target.value)}
                      className="input-field"
                      placeholder="••••••••"
                    />
                  </div>
                )}
              </passwordForm.Field>
              <passwordForm.Field
                name="newPassword"
                validators={{ onChange: ({ value }) => value.length > 0 && value.length < 8 ? 'Min 8 caractères' : undefined }}
              >
                {(field) => (
                  <div>
                    <label className="text-steam-muted text-sm mb-1.5 block">Nouveau mot de passe</label>
                    <input
                      type="password"
                      value={field.state.value}
                      onChange={e => field.handleChange(e.target.value)}
                      className="input-field"
                      placeholder="••••••••"
                    />
                    {field.state.meta.errors.length > 0 && (
                      <p className="text-red-400 text-xs mt-1">{field.state.meta.errors[0]}</p>
                    )}
                  </div>
                )}
              </passwordForm.Field>
              <button type="submit" disabled={passwordMutation.isPending} className="btn-secondary">
                {passwordMutation.isPending ? 'Modification...' : 'Modifier le mot de passe'}
              </button>
            </form>
          </div>

          {/* Liens rapides */}
          <div className="grid grid-cols-2 gap-4">
            <a href="/orders" className="bg-steam-card border border-steam-border rounded-xl p-5 hover:border-steam-accent/50 transition-colors group">
              <div className="w-10 h-10 bg-steam-accent/10 rounded-lg flex items-center justify-center mb-3 group-hover:bg-steam-accent/20 transition-colors">
                <MapPin className="w-5 h-5 text-steam-accent" />
              </div>
              <h3 className="text-white font-semibold text-sm">Mes commandes</h3>
              <p className="text-steam-muted text-xs mt-1">Suivre vos commandes</p>
            </a>
            <div className="bg-steam-card border border-steam-border rounded-xl p-5">
              <div className="w-10 h-10 bg-steam-accent/10 rounded-lg flex items-center justify-center mb-3">
                <User className="w-5 h-5 text-steam-accent" />
              </div>
              <h3 className="text-white font-semibold text-sm">Membre depuis</h3>
              <p className="text-steam-muted text-xs mt-1">
                {new Date(user.createdAt ?? Date.now()).toLocaleDateString('fr-DZ', { month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}