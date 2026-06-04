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

const SIZES = ['UK 4/US 0', 'UK 6/US 2', 'UK 8/US 4', 'UK 10/US 6', 'UK 12/US 8', 'UK 14/US 10', 'UK 16/US 12', 'UK 18/US 14', 'UK 20/US 16', 'UK 22/US 18', 'UK 24/US 20', 'UK 26/US 22', 'Custom']
const COLORS = ['As Shown', 'Custom Color']

const BYKEERAH_PRODUCTS: Product[] = [
  // ── Gilded Reign Collection ──────────────────────────────────────────────
  {
    id: 'the-empress-echo', slug: 'the-empress-echo',
    name: 'The Empress Echo',
    description: 'A commanding statement piece from the Gilded Reign collection. Floor-length silhouette with structured bodice and dramatic sleeves that echo regal power.',
    price: 2100, originalPrice: 3000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8790-1-scaled.jpeg'],
    category: 'gilded-reign', sizes: SIZES, colors: COLORS, inStock: true, rating: 5.0, reviews: 24, badge: 'SALE',
  },
  {
    id: 'the-featherington-flora', slug: 'the-featherington-flora',
    name: 'The Featherington Flora',
    description: 'Romantic and ethereal with intricate floral detailing and a sweeping silhouette. Draws from Bridgerton-era elegance with modern craftsmanship.',
    price: 1400, originalPrice: 2000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9164-scaled.jpeg'],
    category: 'gilded-reign', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.9, reviews: 18, badge: 'SALE',
  },
  {
    id: 'the-sterling-schism', slug: 'the-sterling-schism',
    name: 'The Sterling Schism',
    description: 'Where structure meets rebellion. Sleek body-conscious silhouette with architectural seaming and silver hardware details.',
    price: 700, originalPrice: 1000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9140-2-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9140-2-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9122-scaled.jpeg'],
    category: 'gilded-reign', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.8, reviews: 12, badge: 'SALE',
  },
  {
    id: 'the-daphnes-desire', slug: 'the-daphnes-desire',
    name: "The Daphne's Desire",
    description: 'Cascading layers and a corseted waist. Perfect for galas, weddings, and high-profile events.',
    price: 1400, originalPrice: 2000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9020-510x637.jpeg'],
    category: 'gilded-reign', sizes: SIZES, colors: COLORS, inStock: true, rating: 5.0, reviews: 31, badge: 'SALE',
  },
  {
    id: 'the-eloise-defiant', slug: 'the-eloise-defiant',
    name: 'The Eloise Defiant',
    description: 'Bold and unapologetic. Fierce silhouette lines with luxurious fabric for the woman who commands every room.',
    price: 1750, originalPrice: 2500,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9359-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9359-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8627-scaled.jpeg'],
    category: 'gilded-reign', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.9, reviews: 22, badge: 'BEST SELLER',
  },

  // ── Prom & Evening ────────────────────────────────────────────────────────
  {
    id: 'felicia-dress', slug: 'felicia-dress',
    name: 'Felicia Dress',
    description: 'Ethereal elegance in every stitch. A luxurious gown with structured sleeves — unforgettable at prom, galas, and red-carpet events.',
    price: 900,
    image: 'https://bykeerah.com/wp-content/uploads/2026/06/IMG_5558-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/06/IMG_5558-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/06/IMG_5562-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/06/IMG_5556-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/06/IMG_5571-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.9, reviews: 8, badge: 'NEW',
  },
  {
    id: 'sybil-dress', slug: 'sybil-dress',
    name: 'Sybil Dress',
    description: 'A statement piece that commands attention. Structured sleeves meet a flowing silhouette for the ultimate formal entrance.',
    price: 1000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6379-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_6379-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6377-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6381-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6378-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.8, reviews: 5, badge: 'NEW',
  },
  {
    id: 'avon-dress', slug: 'avon-dress',
    name: 'Avon Dress',
    description: 'Luxuriously crafted for the most special occasions. A breathtaking silhouette that photographs beautifully from every angle.',
    price: 1800,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6610-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_6610-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6612-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6609-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.7, reviews: 3,
  },
  {
    id: 'nori-dress', slug: 'nori-dress',
    name: 'Nori Dress',
    description: 'Floor-length elegance with dramatic structured sleeves. Perfect for prom nights, formal galas, and red-carpet moments.',
    price: 1800,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6195-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_6195-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6205-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6196-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6200-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.8, reviews: 6, badge: 'TRENDING',
  },
  {
    id: 'shiloh-dress', slug: 'shiloh-dress',
    name: 'Shiloh Dress',
    description: 'Ethereal beauty meets structured elegance. Designed to make you the most memorable person in the room.',
    price: 1200,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1632-510x680.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_1632-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1622-1-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1619-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1623-510x680.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.6, reviews: 4,
  },
  {
    id: 'neurons-dress', slug: 'neurons-dress',
    name: 'Neurons Dress',
    description: 'An electric silhouette that sparks attention. Intricate details and a commanding presence for any formal occasion.',
    price: 1500,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1641-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_1641-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1649-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1647-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1651-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.7, reviews: 7,
  },
  {
    id: 'frida-dress', slug: 'frida-dress',
    name: 'Frida Dress',
    description: 'Named for fearless femininity. A luxurious statement gown that blends artistry with wearable glamour.',
    price: 2000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9821-510x680.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_9821-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9822-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9819-510x680.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.9, reviews: 11, badge: 'BEST SELLER',
  },
  {
    id: 'paola-dress', slug: 'paola-dress',
    name: 'Paola Dress',
    description: 'Italian-inspired elegance with a modern twist. Clean lines and luxurious fabric combine for effortless sophistication.',
    price: 1400,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5855-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_5855-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5858-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5854-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.7, reviews: 9,
  },
  {
    id: 'eliza-dress', slug: 'eliza-dress',
    name: 'Eliza Dress',
    description: 'Timeless elegance redefined. A flowing silhouette with exquisite detailing for the modern woman who commands every room.',
    price: 1500,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5740-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_5740-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5764-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5739-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.8, reviews: 13,
  },
  {
    id: 'miranda-dress', slug: 'miranda-dress',
    name: 'Miranda Dress',
    description: 'Structured sleeves meet a flowing body — a masterful balance of power and femininity for formal events.',
    price: 1500,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5417-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_5417-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5410-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5417-1-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.7, reviews: 8,
  },
  {
    id: 'lorna-dress', slug: 'lorna-dress',
    name: 'Lorna Dress',
    description: 'Show-stopping glamour for your most memorable night. Cascading layers and a dramatic silhouette that turns heads.',
    price: 1400, originalPrice: 2000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9003-510x680.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_9003-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9004-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1565-510x886.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.9, reviews: 15, badge: 'SALE',
  },
  {
    id: 'sidonia-dress', slug: 'sidonia-dress',
    name: 'Sidonia Dress',
    description: 'The pinnacle of luxury evening wear. Commanding silhouette for events where nothing but perfection will do.',
    price: 1750, originalPrice: 2500,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4866-510x680.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_4866-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4861-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4870-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4867-510x680.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 5.0, reviews: 19, badge: 'SALE',
  },
  {
    id: 'tulip-dress', slug: 'tulip-dress',
    name: 'Tulip Dress',
    description: "Blooming with elegance. A structured bodice meets a flared skirt inspired by nature's most dramatic flower.",
    price: 1610, originalPrice: 2300,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9895-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_9895-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9888-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9896-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9897-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.8, reviews: 7, badge: 'SALE',
  },
  {
    id: 'aaliyah-dress', slug: 'aaliyah-dress',
    name: 'Aaliyah Dress',
    description: 'Inspired by iconic feminine power. Fluid silhouette with subtle embellishments for effortlessly glamorous looks.',
    price: 1000,
    image: 'https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.6, reviews: 6,
  },
  {
    id: 'zoie-dress', slug: 'zoie-dress',
    name: 'Zoie Dress',
    description: 'Playful meets polished. A dress that transitions effortlessly from prom to black-tie events.',
    price: 900,
    image: 'https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.5, reviews: 4,
  },
  {
    id: 'kaylee-dress', slug: 'kaylee-dress',
    name: 'Kaylee Dress',
    description: 'Sweet sophistication with a modern edge. Perfect for prom, galas, and formal celebrations.',
    price: 900,
    image: 'https://bykeerah.com/wp-content/uploads/2024/06/IMG_0196-600x800.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2024/06/IMG_0196-600x800.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.6, reviews: 5,
  },
  {
    id: 'floria-dress', slug: 'floria-dress',
    name: 'Floria Dress',
    description: 'A garden of elegance. Delicate floral-inspired details on a structured gown for the romantic at heart.',
    price: 1300,
    image: 'https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.7, reviews: 10,
  },
  {
    id: 'davina-dress', slug: 'davina-dress',
    name: 'Davina Dress',
    description: 'Understated luxury for the discerning woman. Clean lines and premium fabric for a timeless formal look.',
    price: 700,
    image: 'https://bykeerah.com/wp-content/uploads/2024/07/556126C5-C750-42F9-9D80-2AD40C7E690E-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2024/07/556126C5-C750-42F9-9D80-2AD40C7E690E-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.5, reviews: 3,
  },
  {
    id: 'amelia-dress', slug: 'amelia-dress',
    name: 'Amelia Dress',
    description: 'Classic elegance with a contemporary twist. Versatile for prom, galas, and formal evenings.',
    price: 420, originalPrice: 600,
    image: 'https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.5, reviews: 12, badge: 'SALE',
  },
  {
    id: 'mabli-dress', slug: 'mabli-dress',
    name: 'Mabli Dress',
    description: 'Welsh for "loveable" — and this gown lives up to its name. Fluid lines and romantic detailing for your most special evening.',
    price: 1400, originalPrice: 2000,
    image: 'https://bykeerah.com/wp-content/uploads/2023/10/65479511f1cfe.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2023/10/65479511f1cfe.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.8, reviews: 14, badge: 'SALE',
  },
  {
    id: 'pax-dress', slug: 'pax-dress',
    name: 'Pax Dress',
    description: 'Peace meets power in this masterfully crafted gown. Structured bodice with a flowing skirt for effortless movement.',
    price: 1050, originalPrice: 1500,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.7, reviews: 9, badge: 'SALE',
  },
  {
    id: 'perdita-dress', slug: 'perdita-dress',
    name: 'Perdita Dress',
    description: 'Shakespearean romance brought to life. A gown that tells a story with every detail, perfect for unforgettable evenings.',
    price: 1400, originalPrice: 2000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.9, reviews: 17, badge: 'SALE',
  },
  {
    id: 'jemma-dress', slug: 'jemma-dress',
    name: 'Jemma Dress',
    description: 'A gemstone come to life. Sparkling details and a figure-flattering cut for a night of pure glamour.',
    price: 910, originalPrice: 1300,
    image: 'https://bykeerah.com/wp-content/uploads/2024/06/3F367CE7-3E8F-453B-B983-295C162C2561-600x750.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2024/06/3F367CE7-3E8F-453B-B983-295C162C2561-600x750.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.6, reviews: 6, badge: 'SALE',
  },
  {
    id: 'drew-dress', slug: 'drew-dress',
    name: 'Drew Dress',
    description: 'Effortlessly cool meets red-carpet ready. A modern silhouette with luxurious finishing for the confident woman.',
    price: 1400, originalPrice: 2000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9895-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_9895-scaled.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.8, reviews: 8, badge: 'NEW',
  },
  {
    id: 'kaia-dress', slug: 'kaia-dress',
    name: 'Kaia Dress',
    description: 'Supermodel-worthy elegance for real women. Sleek lines and premium fabric that drape beautifully.',
    price: 1260, originalPrice: 1800,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4866-510x680.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_4866-510x680.jpeg'],
    category: 'prom-evening', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.7, reviews: 11, badge: 'SALE',
  },

  // ── Midi Dresses ────────────────────────────────────────────────────────
  {
    id: 'iris-satin-midi', slug: 'iris-satin-midi',
    name: 'Iris Satin Midi',
    description: 'Understated luxury in satin. Effortlessly chic for upscale events, dinners, and occasions where less is more.',
    price: 350,
    image: 'https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg'],
    category: 'midi', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.6, reviews: 27,
  },
  {
    id: 'velvet-midi-dress', slug: 'velvet-midi-dress',
    name: 'Velvet Midi Dress',
    description: 'Rich, textured velvet in a flattering midi silhouette. Old-money elegance from sunset dinners to late-night galas.',
    price: 420,
    image: 'https://bykeerah.com/wp-content/uploads/2023/10/65479511f1cfe.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2023/10/65479511f1cfe.jpeg'],
    category: 'midi', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.7, reviews: 33,
  },
  {
    id: 'thomasin-dress', slug: 'thomasin-dress',
    name: 'Thomasin Dress',
    description: 'A refined midi silhouette with elegant details for the modern professional.',
    price: 600,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9164-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9164-scaled.jpeg'],
    category: 'midi', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.5, reviews: 8,
  },
  {
    id: 'rosamund-dress', slug: 'rosamund-dress',
    name: 'Rosamund Dress',
    description: 'Rose-inspired elegance in midi form. A romantic silhouette with subtle floral undertones.',
    price: 700,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9122-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9122-scaled.jpeg'],
    category: 'midi', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.6, reviews: 7,
  },
  {
    id: 'lolanthe-dress', slug: 'lolanthe-dress',
    name: 'Lolanthe Dress',
    description: 'Modern tailoring with feminine elegance. Versatile from office to evening.',
    price: 1000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5855-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_5855-scaled.jpeg'],
    category: 'midi', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.7, reviews: 5,
  },

  // ── Mini Dresses ─────────────────────────────────────────────────────────
  {
    id: 'minerva-dress', slug: 'minerva-dress',
    name: 'Minerva Dress',
    description: 'Goddess-worthy glamour in a mini silhouette. Bold, confident, and utterly unforgettable.',
    price: 150,
    image: 'https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg'],
    category: 'mini', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.4, reviews: 9,
  },
  {
    id: 'greer-dress', slug: 'greer-dress',
    name: 'Greer Dress',
    description: 'Short, chic, and endlessly versatile. A mini dress that works from brunch to after-party.',
    price: 420, originalPrice: 600,
    image: 'https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg'],
    category: 'mini', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.5, reviews: 11, badge: 'SALE',
  },
  {
    id: 'maryjay-dress', slug: 'maryjay-dress',
    name: 'Maryjay Dress',
    description: 'Fun, flirty, and fashion-forward. A mini silhouette with playful detailing for the life of the party.',
    price: 350, originalPrice: 500,
    image: 'https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg'],
    category: 'mini', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.4, reviews: 6, badge: 'SALE',
  },

  // ── Bridal ────────────────────────────────────────────────────────────────
  {
    id: 'allison-civil-wedding-midi', slug: 'allison-civil-wedding-midi',
    name: 'Allison Civil Wedding Midi',
    description: 'Elegant simplicity for the modern bride. Clean lines, midi hemline, and premium fabric that photographs beautifully.',
    price: 500,
    image: 'https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2024/07/556126C5-C750-42F9-9D80-2AD40C7E690E-scaled.jpeg'],
    category: 'bridal', sizes: SIZES, colors: COLORS, inStock: true, rating: 5.0, reviews: 19, badge: 'BRIDAL',
  },
  {
    id: 'petronella-dress', slug: 'petronella-dress',
    name: 'Petronella Bridal Dress',
    description: 'For the bride who dares to be different. A unique silhouette that redefines modern bridal elegance.',
    price: 1400,
    image: 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4861-510x680.jpeg',
    images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_4861-510x680.jpeg'],
    category: 'bridal', sizes: SIZES, colors: COLORS, inStock: true, rating: 4.9, reviews: 7, badge: 'BRIDAL',
  },
]

export const useProductStore = create<ProductState>((set, get) => ({
  products: BYKEERAH_PRODUCTS,
  loading: false,
  error: null,

  setProducts: (products: Product[]) => set({ products }),

  addProduct: (product: Product) => {
    set((state) => ({ products: [...state.products, product] }))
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
