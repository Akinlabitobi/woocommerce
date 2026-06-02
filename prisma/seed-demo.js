const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
const prisma = new PrismaClient()

async function seed() {
  // Admin
  const adminHash = await bcrypt.hash('Admin@123', 12)
  await prisma.user.upsert({
    where: { email: 'admin@bykeerah.com' },
    update: { password: adminHash, role: 'SUPER_ADMIN' },
    create: {
      email: 'admin@bykeerah.com',
      name: 'ByKeerah Admin',
      password: adminHash,
      role: 'SUPER_ADMIN',
      loyaltyPoints: { create: { balance: 0, lifetime: 0 } },
    },
  })
  console.log('Admin: admin@bykeerah.com / Admin@123')

  // Demo staff
  const staffHash = await bcrypt.hash('Staff@123', 12)
  await prisma.user.upsert({
    where: { email: 'sarah@bykeerah.com' },
    update: {},
    create: {
      email: 'sarah@bykeerah.com',
      name: 'Sarah Adeyemi',
      password: staffHash,
      phone: '+2348012345678',
      role: 'STAFF',
      staffId: 'BK-STAFF-001',
    },
  })
  console.log('Staff: sarah@bykeerah.com / Staff@123')

  // Demo customer
  const custHash = await bcrypt.hash('Customer@123', 12)
  await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name: 'Demo Customer',
      password: custHash,
      phone: '+2348099999999',
      role: 'CUSTOMER',
      loyaltyPoints: { create: { balance: 0, lifetime: 0 } },
    },
  })
  console.log('Customer: demo@example.com / Customer@123')

  // Categories
  const catData = [
    { name: 'Gilded Reign', slug: 'gilded-reign' },
    { name: 'Prom & Evening', slug: 'prom-evening' },
    { name: 'Bridal', slug: 'bridal' },
    { name: 'Midi Dresses', slug: 'midi' },
  ]
  for (const c of catData) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c })
  }
  const gilded = await prisma.category.findUnique({ where: { slug: 'gilded-reign' } })
  const prom   = await prisma.category.findUnique({ where: { slug: 'prom-evening' } })
  const bridal = await prisma.category.findUnique({ where: { slug: 'bridal' } })
  const midi   = await prisma.category.findUnique({ where: { slug: 'midi' } })
  console.log('Categories seeded')

  // Products — slugs MUST match the id/slug values in src/store/productStore.ts
  const products = [
    {
      slug: 'the-empress-echo',
      name: 'The Empress Echo',
      description: 'A commanding statement piece from the Gilded Reign collection. Floor-length silhouette with structured bodice and dramatic sleeves that echo regal power.',
      categoryId: gilded.id,
      price: 210000, originalPrice: 300000, stock: 10, sku: 'GR-EE-001',
      sizes: ['XS','S','M','L','XL','Custom'], colors: ['Midnight Black','Ivory'],
      isFeatured: true, isNew: true, isTrending: true, rating: 5.0, reviewCount: 24,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg','https://bykeerah.com/wp-content/uploads/2026/03/DSC_8790-1-scaled.jpeg'],
    },
    {
      slug: 'the-featherington-flora',
      name: 'The Featherington Flora',
      description: 'Romantic and ethereal, this piece draws from Bridgerton-era elegance with modern Nigerian craftsmanship.',
      categoryId: gilded.id,
      price: 140000, originalPrice: 200000, stock: 8, sku: 'GR-FF-002',
      sizes: ['XS','S','M','L','XL','Custom'], colors: ['Blush','Champagne'],
      isFeatured: true, isNew: true, rating: 4.9, reviewCount: 18,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg','https://bykeerah.com/wp-content/uploads/2026/03/DSC_9164-scaled.jpeg'],
    },
    {
      slug: 'the-sterling-schism',
      name: 'The Sterling Schism',
      description: 'Where structure meets rebellion. A sleek, body-conscious silhouette with architectural seaming and silver hardware details.',
      categoryId: gilded.id,
      price: 70000, originalPrice: 100000, stock: 12, sku: 'GR-SS-003',
      sizes: ['XS','S','M','L','XL','Custom'], colors: ['Silver','Black'],
      isFeatured: true, rating: 4.8, reviewCount: 12,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9140-2-scaled.jpeg','https://bykeerah.com/wp-content/uploads/2026/03/DSC_9122-scaled.jpeg'],
    },
    {
      slug: 'the-daphnes-desire',
      name: "The Daphne's Desire",
      description: 'Inspired by desire and feminine power, this gown features cascading layers and a corseted waist.',
      categoryId: gilded.id,
      price: 140000, originalPrice: 200000, stock: 6, sku: 'GR-DD-004',
      sizes: ['XS','S','M','L','XL','Custom'], colors: ['Rose Gold','Dusty Pink'],
      isFeatured: true, isNew: true, rating: 5.0, reviewCount: 31,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg'],
    },
    {
      slug: 'the-eloise-defiant',
      name: 'The Eloise Defiant',
      description: 'Bold and unapologetic. Fierce silhouette lines with luxurious fabric for the woman who commands every room.',
      categoryId: gilded.id,
      price: 175000, originalPrice: 250000, stock: 4, sku: 'GR-ED-005',
      sizes: ['XS','S','M','L','XL','Custom'], colors: ['Emerald','Midnight Blue'],
      isFeatured: true, isTrending: true, rating: 4.9, reviewCount: 22,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9359-scaled.jpeg'],
    },
    {
      slug: 'jeny-prom-dress',
      name: 'Jeny Embellished Prom Dress',
      description: 'Make your prom night unforgettable. Encrusted with hand-applied embellishments that catch every light.',
      categoryId: prom.id,
      price: 45500, originalPrice: 65000, stock: 15, sku: 'PE-JP-001',
      sizes: ['XS','S','M','L','XL','Custom'], colors: ['Gold','Silver','Rose Gold'],
      isFeatured: true, isTrending: true, rating: 4.8, reviewCount: 45,
      images: ['https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg'],
    },
    {
      slug: 'maira-sequin-dress',
      name: 'Maira Sequin Dress',
      description: 'All-over sequin coverage in a figure-flattering fit for night events and galas.',
      categoryId: prom.id,
      price: 28000, originalPrice: 40000, stock: 20, sku: 'PE-MS-002',
      sizes: ['XS','S','M','L','XL'], colors: ['Champagne','Black','Bronze'],
      rating: 4.7, reviewCount: 38,
      images: ['https://bykeerah.com/wp-content/uploads/2024/06/3F367CE7-3E8F-453B-B983-295C162C2561-600x750.jpeg'],
    },
    {
      slug: 'allison-civil-wedding-midi',
      name: 'Allison Civil Wedding Midi',
      description: 'Elegant simplicity for the modern bride with clean lines and a midi hemline.',
      categoryId: bridal.id,
      price: 50000, stock: 8, sku: 'BR-AC-001',
      sizes: ['XS','S','M','L','XL','Custom'], colors: ['Ivory','Champagne White'],
      isFeatured: true, rating: 5.0, reviewCount: 19,
      images: ['https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg'],
    },
    {
      slug: 'iris-satin-midi',
      name: 'Iris Satin Midi',
      description: 'Understated luxury in satin — effortlessly chic for upscale events and dinners.',
      categoryId: midi.id,
      price: 35000, stock: 18, sku: 'MD-IS-001',
      sizes: ['XS','S','M','L','XL'], colors: ['Sage','Mauve','Nude'],
      rating: 4.6, reviewCount: 27,
      images: ['https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg'],
    },
    {
      slug: 'velvet-midi-dress',
      name: 'Velvet Midi Dress',
      description: 'Rich, textured velvet in a flattering midi silhouette exuding old-money elegance.',
      categoryId: midi.id,
      price: 42000, stock: 14, sku: 'MD-VM-002',
      sizes: ['XS','S','M','L','XL'], colors: ['Burgundy','Forest Green','Midnight'],
      rating: 4.7, reviewCount: 33,
      images: ['https://bykeerah.com/wp-content/uploads/2023/10/65479511f1cfe.jpeg'],
    },
  ]

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: { stock: p.stock, price: p.price },
      create: {
        ...p,
        isNew: p.isNew || false,
        isTrending: p.isTrending || false,
        isFeatured: p.isFeatured || false,
        originalPrice: p.originalPrice || null,
      },
    })
  }
  console.log('Products seeded (slugs match productStore ids)')

  // Coupon
  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10', description: '10% off for new customers',
      discountType: 'PERCENTAGE', discountValue: 10, maxDiscount: 20000,
      minPurchase: 50000, usageLimit: 100,
      validFrom: new Date(), validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  })
  console.log('Coupon: WELCOME10')

  await prisma.$disconnect()
  console.log('\n=== DEMO LOGINS ===')
  console.log('Admin:    admin@bykeerah.com  /  Admin@123')
  console.log('Staff:    sarah@bykeerah.com  /  Staff@123')
  console.log('Customer: demo@example.com    /  Customer@123')
}

seed().catch((e) => { console.error(e); process.exit(1) })
