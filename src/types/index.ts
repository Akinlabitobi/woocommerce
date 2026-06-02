// Product Types
export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  longDescription: string | null
  categoryId: string
  price: number
  originalPrice: number | null
  cost: number | null
  discount: number
  images: string[]
  videoUrl: string | null
  sizes: string[]
  colors: string[]
  stock: number
  sku: string | null
  sizeChart: string | null
  measurements: string | null
  rating: number
  reviewCount: number
  isFeatured: boolean
  isNew: boolean
  isTrending: boolean
  createdAt: Date
  updatedAt: Date
}

export interface ProductVariant {
  id: string
  productId: string
  size: string
  color: string
  stock: number
  sku: string | null
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image: string | null
  createdAt: Date
  updatedAt: Date
}

// Cart Types
export interface CartItem {
  id: string
  productId: string
  product: Product
  quantity: number
  size: string
  color: string
  selectedPrice: number
}

export interface Cart {
  items: CartItem[]
  subtotal: number
  tax: number
  shipping: number
  discount: number
  total: number
}

// Order Types
export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  READY_FOR_PICKUP = 'READY_FOR_PICKUP',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentStatus {
  UNPAID = 'UNPAID',
  PAID = 'PAID',
  PARTIAL = 'PARTIAL',
  REFUNDED = 'REFUNDED',
  FAILED = 'FAILED',
}

export interface OrderItem {
  id: string
  orderId: string
  productId: string
  product: Product
  quantity: number
  size: string
  color: string
  unitPrice: number
  totalPrice: number
}

export interface Order {
  id: string
  orderNumber: string
  customerId: string
  assignedStaffId: string | null
  status: OrderStatus
  paymentStatus: PaymentStatus
  email: string
  phone: string
  whatsapp: string | null
  wechat: string | null
  shippingAddress: Address
  billingAddress: Address
  items: OrderItem[]
  customNotes: string | null
  measurements: any
  subtotal: number
  shippingCost: number
  tax: number
  discount: number
  total: number
  trackingNumber: string | null
  estimatedDelivery: Date | null
  deliveredAt: Date | null
  emailSent: boolean
  whatsappSent: boolean
  wechatSent: boolean
  createdAt: Date
  updatedAt: Date
}

// User Types
export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  STAFF = 'STAFF',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export interface Address {
  id?: string
  type: 'billing' | 'shipping' | 'both'
  street: string
  city: string
  state: string
  country: string
  zipCode: string
  isDefault?: boolean
}

export interface User {
  id: string
  email: string
  name: string | null
  phone: string | null
  whatsapp: string | null
  wechat: string | null
  profileImage: string | null
  role: UserRole
  gender: string | null
  dateOfBirth: Date | null
  nationality: string | null
  address: string | null
  city: string | null
  state: string | null
  country: string | null
  zipCode: string | null
  staffId: string | null
  createdAt: Date
  updatedAt: Date
}

// Payment Types
export enum PaymentMethod {
  PAYSTACK = 'PAYSTACK',
  FLUTTERWAVE = 'FLUTTERWAVE',
  STRIPE = 'STRIPE',
  BANK_TRANSFER = 'BANK_TRANSFER',
  COD = 'COD',
}

export interface Payment {
  id: string
  orderId: string
  userId: string
  amount: number
  currency: string
  status: PaymentStatus
  paymentMethod: PaymentMethod
  reference: string | null
  transactionId: string | null
  paystackRef: string | null
  flutterRef: string | null
  stripeRef: string | null
  errorMessage: string | null
  createdAt: Date
  updatedAt: Date
}

// Invoice Types
export interface Invoice {
  id: string
  orderId: string
  invoiceNumber: string
  invoiceDate: Date
  pdfUrl: string | null
  sentViaEmail: boolean
  sentViaWhatsapp: boolean
  sentViaWechat: boolean
  createdAt: Date
  updatedAt: Date
}

// Review Types
export interface Review {
  id: string
  productId: string
  userId: string
  rating: number
  title: string
  content: string | null
  verified: boolean
  createdAt: Date
  updatedAt: Date
}

// Wishlist Types
export interface WishlistItem {
  id: string
  productId: string
  product: Product
  addedAt: Date
}

export interface Wishlist {
  id: string
  userId: string
  items: WishlistItem[]
  createdAt: Date
  updatedAt: Date
}

// Loyalty Types
export interface LoyaltyPoints {
  id: string
  userId: string
  balance: number
  lifetime: number
  createdAt: Date
  updatedAt: Date
}

// Coupon Types
export interface Coupon {
  id: string
  code: string
  description: string | null
  discountType: 'PERCENTAGE' | 'FIXED'
  discountValue: number
  maxDiscount: number | null
  minPurchase: number | null
  usageLimit: number | null
  usageCount: number
  validFrom: Date
  validUntil: Date
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
  statusCode: number
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    total: number
    page: number
    pageSize: number
    totalPages: number
  }
}

// Session Types
export interface Session {
  user: User & {
    id: string
    email: string
    role: UserRole
  }
  expires: string
}
