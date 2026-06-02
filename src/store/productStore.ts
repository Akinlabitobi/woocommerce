import { create } from 'zustand'

export interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  image: string
  images?: string[]
  category: string
  sizes?: string[]
  colors?: string[]
  inStock: boolean
  rating?: number
  reviews?: number
  badge?: string
  slug?: string
}

interface ProductState {
  products: Product[]
  loading: boolean
  error: string | null
  setProducts: (products: Product[]) => void
  addProduct: (product: Product) => void
  getProductById: (id: string) => Product | undefined
  getProductsByCategory: (category: string) => Product[]
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

const BYKEERAH_PRODUCTS: Product[] = [
  {
    id: 'the-empress-echo',
    slug: 'the-empress-echo',
    name: 'The Empress Echo',
    description: 'A commanding statement piece from the Gilded Reign collection. Floor-length silhouette with structured bodice and dramatic sleeves that echo regal power.',
    price: 210000,
    originalPrice: 300000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg',
    images: [
      'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg',
      'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8790-1-scaled.jpeg',
    ],
    category: 'gilded-reign',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
    colors: ['Midnight Black', 'Ivory'],
    inStock: true,
    rating: 5.0,
    reviews: 24,
    badge: 'SALE',
  },
  {
    id: 'the-featherington-flora',
    slug: 'the-featherington-flora',
    name: 'The Featherington Flora',
    description: 'Romantic and ethereal, this piece draws from Bridgerton-era elegance with modern Nigerian craftsmanship. Intricate floral detailing and a sweeping silhouette.',
    price: 140000,
    originalPrice: 200000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg',
    images: [
      'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg',
      'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9164-scaled.jpeg',
    ],
    category: 'gilded-reign',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
    colors: ['Blush', 'Champagne'],
    inStock: true,
    rating: 4.9,
    reviews: 18,
    badge: 'SALE',
  },
  {
    id: 'the-sterling-schism',
    slug: 'the-sterling-schism',
    name: 'The Sterling Schism',
    description: 'Where structure meets rebellion. A sleek, body-conscious silhouette with architectural seaming and silver hardware details that speak to the modern woman.',
    price: 70000,
    originalPrice: 100000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9140-2-scaled.jpeg',
    images: [
      'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9140-2-scaled.jpeg',
      'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9122-scaled.jpeg',
    ],
    category: 'gilded-reign',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
    colors: ['Silver', 'Black'],
    inStock: true,
    rating: 4.8,
    reviews: 12,
    badge: 'SALE',
  },
  {
    id: 'the-daphnes-desire',
    slug: 'the-daphnes-desire',
    name: "The Daphne's Desire",
    description: 'Inspired by desire and feminine power, this gown features cascading layers and a corseted waist. Perfect for galas, weddings, and high-profile events.',
    price: 140000,
    originalPrice: 200000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg',
    images: [
      'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg',
      'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9020-510x637.jpeg',
    ],
    category: 'gilded-reign',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
    colors: ['Rose Gold', 'Dusty Pink'],
    inStock: true,
    rating: 5.0,
    reviews: 31,
    badge: 'SALE',
  },
  {
    id: 'the-eloise-defiant',
    slug: 'the-eloise-defiant',
    name: 'The Eloise Defiant',
    description: 'Bold and unapologetic. The Eloise Defiant combines fierce silhouette lines with luxurious fabric for the woman who commands every room she enters.',
    price: 175000,
    originalPrice: 250000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9359-scaled.jpeg',
    images: [
      'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9359-scaled.jpeg',
      'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8627-scaled.jpeg',
    ],
    category: 'gilded-reign',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
    colors: ['Emerald', 'Midnight Blue'],
    inStock: true,
    rating: 4.9,
    reviews: 22,
    badge: 'BEST SELLER',
  },
  {
    id: 'jeny-prom-dress',
    slug: 'jeny-prom-dress',
    name: 'Jeny Embellished Prom Dress',
    description: 'Make your prom night unforgettable. The Jeny is encrusted with hand-applied embellishments that catch every light — a showstopper from every angle.',
    price: 45500,
    originalPrice: 65000,
    image: 'https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg',
    images: [
      'https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg',
      'https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg',
    ],
    category: 'prom-evening',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
    colors: ['Gold', 'Silver', 'Rose Gold'],
    inStock: true,
    rating: 4.8,
    reviews: 45,
    badge: 'BEST SELLER',
  },
  {
    id: 'maira-sequin-dress',
    slug: 'maira-sequin-dress',
    name: 'Maira Sequin Dress',
    description: 'All-over sequin coverage in a figure-flattering fit. The Maira is your go-to for night events, galas, and celebrations that demand you shine.',
    price: 28000,
    originalPrice: 40000,
    image: 'https://bykeerah.com/wp-content/uploads/2024/06/3F367CE7-3E8F-453B-B983-295C162C2561-600x750.jpeg',
    images: [
      'https://bykeerah.com/wp-content/uploads/2024/06/3F367CE7-3E8F-453B-B983-295C162C2561-600x750.jpeg',
      'https://bykeerah.com/wp-content/uploads/2024/06/IMG_0196-600x800.jpeg',
    ],
    category: 'prom-evening',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Champagne', 'Black', 'Bronze'],
    inStock: true,
    rating: 4.7,
    reviews: 38,
    badge: 'SALE',
  },
  {
    id: 'allison-civil-wedding-midi',
    slug: 'allison-civil-wedding-midi',
    name: 'Allison Civil Wedding Midi',
    description: 'Elegant simplicity for the modern bride. The Allison features clean lines, a midi hemline, and premium fabric that photographs beautifully in any setting.',
    price: 50000,
    image: 'https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg',
    images: [
      'https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg',
      'https://bykeerah.com/wp-content/uploads/2024/07/556126C5-C750-42F9-9D80-2AD40C7E690E-scaled.jpeg',
    ],
    category: 'bridal',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
    colors: ['Ivory', 'Champagne White'],
    inStock: true,
    rating: 5.0,
    reviews: 19,
  },
  {
    id: 'iris-satin-midi',
    slug: 'iris-satin-midi',
    name: 'Iris Satin Midi',
    description: 'Understated luxury in satin. The Iris Midi is effortlessly chic — perfect for upscale events, dinners, and occasions where less is always more.',
    price: 35000,
    image: 'https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg'],
    category: 'midi',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Sage', 'Mauve', 'Nude'],
    inStock: true,
    rating: 4.6,
    reviews: 27,
  },
  {
    id: 'velvet-midi-dress',
    slug: 'velvet-midi-dress',
    name: 'Velvet Midi Dress',
    description: 'Rich, textured velvet in a flattering midi silhouette. Exudes old-money elegance and works from sunset dinners to late-night galas.',
    price: 42000,
    image: 'https://bykeerah.com/wp-content/uploads/2023/10/65479511f1cfe.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2023/10/65479511f1cfe.jpeg'],
    category: 'midi',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Burgundy', 'Forest Green', 'Midnight'],
    inStock: true,
    rating: 4.7,
    reviews: 33,
  },
]

export const useProductStore = create<ProductState>((set, get) => ({
  products: BYKEERAH_PRODUCTS,
  loading: false,
  error: null,

  setProducts: (products: Product[]) => set({ products }),

  addProduct: (product: Product) => {
    set((state) => ({
      products: [...state.products, product],
    }))
  },

  getProductById: (id: string) => {
    const { products } = get()
    return products.find((p) => p.id === id || p.slug === id)
  },

  getProductsByCategory: (category: string) => {
    const { products } = get()
    return products.filter((p) => p.category === category)
  },

  setLoading: (loading: boolean) => set({ loading }),

  setError: (error: string | null) => set({ error }),
}))
