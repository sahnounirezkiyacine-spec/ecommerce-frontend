
export type UserRole = 'customer' | 'admin'

export type ProductCategory =
  | 'smartphones' | 'laptops' | 'tablets' | 'accessories'
  | 'audio' | 'gaming' | 'cameras' | 'tv' | 'components' | 'other'

export type OrderStatus =
  | 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered'
  | 'cancelled' | 'refunded'

export type PaymentMethod =
  | 'credit_card' | 'paypal' | 'bank_transfer' | 'cash_on_delivery'

export interface User {
  _id: string
  firstName: string
  lastName: string
  email: string
  role: UserRole
  phone?: string
  addresses: ShippingAddress[]
  isActive: boolean
  createdAt: string
}

export interface ShippingAddress {
  _id?: string
  fullName: string
  address: string
  city: string
  wilaya: string
  postalCode: string
  phone: string
}

export interface Product {
  _id: string
  name: string
  slug: string
  description: string
  shortDescription: string
  price: number
  compareAtPrice?: number
  category: ProductCategory
  brand: string
  sku: string
  stock: number
  images: string[]
  thumbnail: string
  specifications: Record<string, string>
  tags: string[]
  ratings: { average: number; count: number }
  isActive: boolean
  isFeatured: boolean
  createdAt: string
}

export interface Review {
  _id: string
  user: { _id: string; firstName: string; lastName: string }
  rating: number
  title: string
  comment: string
  isVerifiedPurchase: boolean
  createdAt: string
}

export interface CartItem {
  product: Product
  quantity: number
  priceAtTime: number
}

export interface Cart {
  _id: string
  user: string
  items: CartItem[]
  total: number
}

export interface OrderItem {
  product: Product
  quantity: number
  priceAtTime: number
}

export interface Order {
  _id: string
  orderNumber: string
  items: OrderItem[]
  shippingAddress: ShippingAddress
  subtotal: number
  shippingCost: number
  tax: number
  total: number
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: string
  notes?: string
  createdAt: string
}

export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
}

export interface AuthTokens {
  token: string
  user: User
}