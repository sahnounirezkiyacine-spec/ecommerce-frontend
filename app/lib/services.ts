import api from './api'
import type {
  ApiResponse, AuthTokens, User, Product, PaginatedResult,
  Cart, Order, Review, ShippingAddress,
} from '../types'

// ── Auth ───────────────────────────────────────────────────
export const authService = {
  register: (data: { firstName: string; lastName: string; email: string; password: string }) =>
    api.post<ApiResponse<AuthTokens>>('/auth/register', data).then(r => r.data),

  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<AuthTokens>>('/auth/login', data).then(r => r.data),

  me: () =>
    api.get<ApiResponse<User>>('/auth/me').then(r => r.data),
}

// ── Produits ───────────────────────────────────────────────
export interface ProductQuery {
  page?: number
  limit?: number
  category?: string
  brand?: string
  minPrice?: number
  maxPrice?: number
  search?: string
  featured?: boolean
  inStock?: boolean
  sort?: string
  order?: 'asc' | 'desc'
}

export const productService = {
  list: (params: ProductQuery = {}) =>
    api.get<ApiResponse<PaginatedResult<Product>>>('/products', { params }).then(r => r.data),

  bySlug: (slug: string) =>
    api.get<ApiResponse<{ product: Product; reviews: Review[] }>>(`/products/${slug}`).then(r => r.data),

  featured: () =>
    api.get<ApiResponse<Product[]>>('/products/featured').then(r => r.data),

  categories: () =>
    api.get<ApiResponse<{ _id: string; count: number; minPrice: number; maxPrice: number }[]>>('/products/categories').then(r => r.data),

  createReview: (slug: string, data: { rating: number; title: string; comment: string }) =>
    api.post<ApiResponse<Review>>(`/products/${slug}/reviews`, data).then(r => r.data),
}

// ── Panier ─────────────────────────────────────────────────
export const cartService = {
  get: () =>
    api.get<ApiResponse<Cart>>('/cart').then(r => r.data),

  add: (productId: string, quantity: number) =>
    api.post<ApiResponse<Cart>>('/cart/items', { productId, quantity }).then(r => r.data),

  update: (productId: string, quantity: number) =>
    api.put<ApiResponse<Cart>>(`/cart/items/${productId}`, { quantity }).then(r => r.data),

  remove: (productId: string) =>
    api.delete<ApiResponse<Cart>>(`/cart/items/${productId}`).then(r => r.data),

  clear: () =>
    api.delete<ApiResponse<null>>('/cart').then(r => r.data),
}

// ── Commandes ──────────────────────────────────────────────
export const orderService = {
  create: (data: { shippingAddress: ShippingAddress; paymentMethod: string; notes?: string }) =>
    api.post<ApiResponse<Order>>('/orders', data).then(r => r.data),

  list: (params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<PaginatedResult<Order>>>('/orders', { params }).then(r => r.data),

  byId: (id: string) =>
    api.get<ApiResponse<Order>>(`/orders/${id}`).then(r => r.data),
}

// ── Profil ─────────────────────────────────────────────────
export const userService = {
  updateProfile: (data: { firstName?: string; lastName?: string; phone?: string }) =>
    api.put<ApiResponse<User>>('/users/profile', data).then(r => r.data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put<ApiResponse<null>>('/users/password', data).then(r => r.data),

  addAddress: (data: ShippingAddress) =>
    api.post<ApiResponse<ShippingAddress[]>>('/users/addresses', data).then(r => r.data),

  removeAddress: (addressId: string) =>
    api.delete<ApiResponse<ShippingAddress[]>>(`/users/addresses/${addressId}`).then(r => r.data),
}