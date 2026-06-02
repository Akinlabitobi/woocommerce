import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding ByKeerah database...')

  // Categories
  const categories = [
    { name: 'Gilded Reign', slug: 'gilded-reign', description: 'The signature Renaissance-meets-modern luxury collection', image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg' },
    { name: 'Prom & Evening', slug: 'prom-evening', description: 'Dazzling pieces for your most memorable nights', image: 'https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg' },
    { name: 'Midi Dresses', slug: 'midi', description: 'Sophisticated midi-length silhouettes for every occasion', image: 'https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg' },
    { name: 'Bridal', slug: 'bridal', description: 'Exquisite bridal and civil wedding pieces', image: 'https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg' },
  ]

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    })
  }
  console.log('Categories seeded')

  const gildedReign = await prisma.category.findUnique({ where: { slug: 'gilded-reign' } })
  const promEvening = await prisma.category.findUnique({ where: { slug: 'prom-evening' } })
  const midi = await prisma.category.findUnique({ where: { slug: 'midi' } })
  const bridal = await prisma.category.findUnique({ where: { slug: 'bridal' } })

  // Products
  const products = [
    {
      name: 'The Empress Echo',
      slug: 'the-empress-echo',
      description: 'A commanding statement piece from the Gilded Reign collection. Floor-length silhouette with structured bodice and dramatic sleeves that echo regal power.',
      categoryId: gildedReign!.id,
      price: 210000,
      originalPrice: 300000,
      images: [
        'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg',
        'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8790-1-scaled.jpeg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
      colors: ['Midnight Black', 'Ivory'],
      stock: 5,
      sku: 'GR-EE-001',
      isFeatured: true,
      isNew: true,
      isTrending: true,
      rating: 5.0,
      reviewCount: 24,
    },
    {
      name: 'The Featherington Flora',
      slug: 'the-featherington-flora',
      description: 'Romantic and ethereal, this piece draws from Bridgerton-era elegance with modern Nigerian craftsmanship. Intricate floral detailing and a sweeping silhouette.',
      categoryId: gildedReign!.id,
      price: 140000,
      originalPrice: 200000,
      images: [
        'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg',
        'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9164-scaled.jpeg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
      colors: ['Blush', 'Champagne'],
      stock: 8,
      sku: 'GR-FF-002',
      isFeatured: true,
      isNew: true,
      rating: 4.9,
      reviewCount: 18,
    },
    {
      name: 'The Sterling Schism',
      slug: 'the-sterling-schism',
      description: 'Where structure meets rebellion. A sleek, body-conscious silhouette with architectural seaming and silver hardware details that speak to the modern woman.',
      categoryId: gildedReign!.id,
      price: 70000,
      originalPrice: 100000,
      images: [
        'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9140-2-scaled.jpeg',
        'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9122-scaled.jpeg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
      colors: ['Silver', 'Black'],
      stock: 12,
      sku: 'GR-SS-003',
      isFeatured: true,
      rating: 4.8,
      reviewCount: 12,
    },
    {
      name: "The Daphne's Desire",
      slug: 'the-daphnes-desire',
      description: 'Inspired by desire and feminine power, this gown features cascading layers and a corseted waist. Perfect for galas, weddings, and high-profile events.',
      categoryId: gildedReign!.id,
      price: 140000,
      originalPrice: 200000,
      images: [
        'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg',
        'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9020-510x637.jpeg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
      colors: ['Rose Gold', 'Dusty Pink'],
      stock: 6,
      sku: 'GR-DD-004',
      isFeatured: true,
      isNew: true,
      rating: 5.0,
      reviewCount: 31,
    },
    {
      name: 'The Eloise Defiant',
      slug: 'the-eloise-defiant',
      description: 'Bold and unapologetic. The Eloise Defiant combines fierce silhouette lines with luxurious fabric for the woman who commands every room she enters.',
      categoryId: gildedReign!.id,
      price: 175000,
      originalPrice: 250000,
      images: [
        'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9359-scaled.jpeg',
        'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8627-scaled.jpeg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
      colors: ['Emerald', 'Midnight Blue'],
      stock: 4,
      sku: 'GR-ED-005',
      isFeatured: true,
      isTrending: true,
      rating: 4.9,
      reviewCount: 22,
    },
    {
      name: 'Jeny Embellished Prom Dress',
      slug: 'jeny-prom-dress',
      description: 'Make your prom night unforgettable. The Jeny is encrusted with hand-applied embellishments that catch every light — a showstopper from every angle.',
      categoryId: promEvening!.id,
      price: 45500,
      originalPrice: 65000,
      images: [
        'https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg',
        'https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
      colors: ['Gold', 'Silver', 'Rose Gold'],
      stock: 15,
      sku: 'PE-JP-001',
      isFeatured: true,
      isTrending: true,
      rating: 4.8,
      reviewCount: 45,
    },
    {
      name: 'Maira Sequin Dress',
      slug: 'maira-sequin-dress',
      description: 'All-over sequin coverage in a figure-flattering fit. The Maira is your go-to for night events, galas, and celebrations that demand you shine.',
      categoryId: promEvening!.id,
      price: 28000,
      originalPrice: 40000,
      images: [
        'https://bykeerah.com/wp-content/uploads/2024/06/3F367CE7-3E8F-453B-B983-295C162C2561-600x750.jpeg',
        'https://bykeerah.com/wp-content/uploads/2024/06/IMG_0196-600x800.jpeg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Champagne', 'Black', 'Bronze'],
      stock: 20,
      sku: 'PE-MS-002',
      rating: 4.7,
      reviewCount: 38,
    },
    {
      name: 'Allison Civil Wedding Midi',
      slug: 'allison-civil-wedding-midi',
      description: 'Elegant simplicity for the modern bride. The Allison features clean lines, a midi hemline, and premium fabric that photographs beautifully in any setting.',
      categoryId: bridal!.id,
      price: 50000,
      images: [
        'https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg',
        'https://bykeerah.com/wp-content/uploads/2024/07/556126C5-C750-42F9-9D80-2AD40C7E690E-scaled.jpeg',
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom'],
      colors: ['Ivory', 'Champagne White'],
      stock: 8,
      sku: 'BR-AC-001',
      isFeatured: true,
      rating: 5.0,
      reviewCount: 19,
    },
    {
      name: 'Iris Satin Midi',
      slug: 'iris-satin-midi',
      description: 'Understated luxury in satin. The Iris Midi is effortlessly chic — perfect for upscale events, dinners, and occasions where less is always more.',
      categoryId: midi!.id,
      price: 35000,
      images: ['https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg'],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Sage', 'Mauve', 'Nude'],
      stock: 18,
      sku: 'MD-IS-001',
      rating: 4.6,
      reviewCount: 27,
    },
    {
      name: 'Velvet Midi Dress',
      slug: 'velvet-midi-dress',
      description: 'Rich, textured velvet in a flattering midi silhouette. Exudes old-money elegance and works from sunset dinners to late-night galas.',
      categoryId: midi!.id,
      price: 42000,
      images: ['https://bykeerah.com/wp-content/uploads/2023/10/65479511f1cfe.jpeg'],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Burgundy', 'Forest Green', 'Midnight'],
      stock: 14,
      sku: 'MD-VM-002',
      rating: 4.7,
      reviewCount: 33,
    },
  ]

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...p,
        isNew: (p as any).isNew ?? false,
        isTrending: (p as any).isTrending ?? false,
        isFeatured: (p as any).isFeatured ?? false,
      },
    })
  }
  console.log('Products seeded')

  // Admin user
  const adminPasswordHash = await bcrypt.hash('admin123456', 12)
  await prisma.user.upsert({
    where: { email: 'admin@bykeerah.com' },
    update: {},
    create: {
      email: 'admin@bykeerah.com',
      name: 'ByKeerah Admin',
      password: adminPasswordHash,
      role: 'SUPER_ADMIN',
      loyaltyPoints: { create: { balance: 0, lifetime: 0 } },
    },
  })
  console.log('Admin user: admin@bykeerah.com / admin123456')

  // Sample coupon
  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      description: '10% off for new customers',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      maxDiscount: 20000,
      minPurchase: 50000,
      usageLimit: 100,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  })
  console.log('Sample coupon WELCOME10 seeded')

  console.log('Database seeding complete!')
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1) })
