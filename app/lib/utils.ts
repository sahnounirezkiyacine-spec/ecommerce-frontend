import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('fr-DZ', {
    style: 'decimal',
    minimumFractionDigits: 0,
  }).format(price) + ' DA'
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('fr-DZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  processing: 'En traitement',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
  refunded: 'Remboursée',
}

export const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: 'text-yellow-400 bg-yellow-400/10',
  confirmed: 'text-blue-400 bg-blue-400/10',
  processing: 'text-purple-400 bg-purple-400/10',
  shipped: 'text-cyan-400 bg-cyan-400/10',
  delivered: 'text-green-400 bg-green-400/10',
  cancelled: 'text-red-400 bg-red-400/10',
  refunded: 'text-gray-400 bg-gray-400/10',
}

export const CATEGORY_LABELS: Record<string, string> = {
  smartphones: 'Smartphones',
  laptops: 'Laptops',
  tablets: 'Tablettes',
  accessories: 'Accessoires',
  audio: 'Audio',
  gaming: 'Gaming',
  cameras: 'Caméras',
  tv: 'TV',
  components: 'Composants',
  other: 'Autres',
}

export const CATEGORY_ICONS: Record<string, string> = {
  smartphones: '📱',
  laptops: '💻',
  tablets: '📟',
  accessories: '🎧',
  audio: '🔊',
  gaming: '🎮',
  cameras: '📷',
  tv: '📺',
  components: '⚙️',
  other: '📦',
}