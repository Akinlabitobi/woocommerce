const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
const prisma = new PrismaClient()

const SIZES = ['UK 4/US 0', 'UK 6/US 2', 'UK 8/US 4', 'UK 10/US 6', 'UK 12/US 8', 'UK 14/US 10', 'UK 16/US 12', 'UK 18/US 14', 'UK 20/US 16', 'UK 22/US 18', 'UK 24/US 20', 'UK 26/US 22', 'Custom']
const COLORS = ['As Shown', 'Custom Color']

async function seed() {
  // ── Users ──────────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash('Admin@123', 12)
  await prisma.user.upsert({
    where: { email: 'admin@bykeerah.com' },
    update: { password: adminHash, role: 'SUPER_ADMIN' },
    create: { email: 'admin@bykeerah.com', name: 'ByKeerah Admin', password: adminHash, role: 'SUPER_ADMIN', loyaltyPoints: { create: { balance: 0, lifetime: 0 } } },
  })
  const staffHash = await bcrypt.hash('Staff@123', 12)
  await prisma.user.upsert({
    where: { email: 'sarah@bykeerah.com' },
    update: {},
    create: { email: 'sarah@bykeerah.com', name: 'Sarah Adeyemi', password: staffHash, phone: '+2348012345678', role: 'STAFF', staffId: 'BK-STAFF-001' },
  })
  const custHash = await bcrypt.hash('Customer@123', 12)
  await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: { email: 'demo@example.com', name: 'Demo Customer', password: custHash, phone: '+2348099999999', role: 'CUSTOMER', loyaltyPoints: { create: { balance: 0, lifetime: 0 } } },
  })
  console.log('Users seeded')

  // ── Categories ─────────────────────────────────────────────────────────
  const cats = [
    { name: 'Gilded Reign', slug: 'gilded-reign', description: 'Signature Renaissance-meets-modern luxury collection' },
    { name: 'Prom & Evening', slug: 'prom-evening', description: 'Dazzling pieces for your most memorable nights' },
    { name: 'Bridal', slug: 'bridal', description: 'Exquisite bridal and civil wedding pieces' },
    { name: 'Midi Dresses', slug: 'midi', description: 'Sophisticated midi-length silhouettes' },
    { name: 'Mini Dresses', slug: 'mini', description: 'Chic short dresses for every occasion' },
    { name: 'Accessories', slug: 'accessories', description: 'Beaded accessories and bags' },
  ]
  for (const c of cats) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c })
  }
  const catMap = {}
  for (const c of cats) {
    catMap[c.slug] = await prisma.category.findUnique({ where: { slug: c.slug } })
  }
  console.log('Categories seeded')

  // ── Products ───────────────────────────────────────────────────────────
  // Real products from bykeerah.com with actual images and USD prices
  const products = [
    // ── Gilded Reign Collection ──
    {
      slug: 'the-empress-echo',
      name: 'The Empress Echo',
      description: 'A commanding statement piece from the Gilded Reign collection. Floor-length silhouette with structured bodice and dramatic sleeves that echo regal power. Customizable to your perfect fit.',
      categorySlug: 'gilded-reign',
      price: 2100, originalPrice: 3000, stock: 5, sku: 'GR-EE-001',
      isFeatured: true, isNew: true, isTrending: true, rating: 5.0, reviewCount: 24,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8790-1-scaled.jpeg'],
    },
    {
      slug: 'the-featherington-flora',
      name: 'The Featherington Flora',
      description: 'Romantic and ethereal with intricate floral detailing and a sweeping silhouette. Draws from Bridgerton-era elegance with modern craftsmanship.',
      categorySlug: 'gilded-reign',
      price: 1400, originalPrice: 2000, stock: 8, sku: 'GR-FF-002',
      isFeatured: true, isNew: true, rating: 4.9, reviewCount: 18,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9164-scaled.jpeg'],
    },
    {
      slug: 'the-sterling-schism',
      name: 'The Sterling Schism',
      description: 'Where structure meets rebellion. A sleek, body-conscious silhouette with architectural seaming and silver hardware details that speak to the modern woman.',
      categorySlug: 'gilded-reign',
      price: 700, originalPrice: 1000, stock: 12, sku: 'GR-SS-003',
      isFeatured: true, rating: 4.8, reviewCount: 12,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9140-2-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9122-scaled.jpeg'],
    },
    {
      slug: 'the-daphnes-desire',
      name: "The Daphne's Desire",
      description: 'Inspired by desire and feminine power, this gown features cascading layers and a corseted waist. Perfect for galas, weddings, and high-profile events.',
      categorySlug: 'gilded-reign',
      price: 1400, originalPrice: 2000, stock: 6, sku: 'GR-DD-004',
      isFeatured: true, isNew: true, rating: 5.0, reviewCount: 31,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9020-510x637.jpeg'],
    },
    {
      slug: 'the-eloise-defiant',
      name: 'The Eloise Defiant',
      description: 'Bold and unapologetic. Fierce silhouette lines with luxurious fabric for the woman who commands every room she enters.',
      categorySlug: 'gilded-reign',
      price: 1750, originalPrice: 2500, stock: 4, sku: 'GR-ED-005',
      isFeatured: true, isTrending: true, rating: 4.9, reviewCount: 22,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9359-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8627-scaled.jpeg'],
    },

    // ── Prom & Evening ──
    {
      slug: 'felicia-dress',
      name: 'Felicia Dress',
      description: 'Ethereal elegance in every stitch. A luxurious gown with structured sleeves — make an unforgettable entrance at prom, galas, and red-carpet events.',
      categorySlug: 'prom-evening',
      price: 900, stock: 10, sku: 'PE-FEL-001',
      isFeatured: true, isNew: true, rating: 4.9, reviewCount: 8,
      images: ['https://bykeerah.com/wp-content/uploads/2026/06/IMG_5558-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/06/IMG_5562-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/06/IMG_5556-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/06/IMG_5571-scaled.jpeg'],
    },
    {
      slug: 'sybil-dress',
      name: 'Sybil Dress',
      description: 'A statement piece that commands attention. Structured sleeves meet a flowing silhouette for the ultimate formal entrance.',
      categorySlug: 'prom-evening',
      price: 1000, stock: 8, sku: 'PE-SYB-002',
      isFeatured: true, isNew: true, rating: 4.8, reviewCount: 5,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_6379-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6377-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6381-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6378-scaled.jpeg'],
    },
    {
      slug: 'avon-dress',
      name: 'Avon Dress',
      description: 'Luxuriously crafted for the most special occasions. A breathtaking silhouette that photographs beautifully from every angle.',
      categorySlug: 'prom-evening',
      price: 1800, stock: 6, sku: 'PE-AVN-003',
      isFeatured: true, rating: 4.7, reviewCount: 3,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_6610-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6612-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6609-scaled.jpeg'],
    },
    {
      slug: 'nori-dress',
      name: 'Nori Dress',
      description: 'Floor-length elegance with dramatic structured sleeves. Perfect for prom nights, formal galas, and red-carpet moments.',
      categorySlug: 'prom-evening',
      price: 1800, stock: 7, sku: 'PE-NOR-004',
      isTrending: true, rating: 4.8, reviewCount: 6,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_6195-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6205-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6196-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6200-scaled.jpeg'],
    },
    {
      slug: 'shiloh-dress',
      name: 'Shiloh Dress',
      description: 'Ethereal beauty meets structured elegance. This gown is designed to make you the most memorable person in the room.',
      categorySlug: 'prom-evening',
      price: 1200, stock: 9, sku: 'PE-SHI-005',
      rating: 4.6, reviewCount: 4,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_1632-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1622-1-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1619-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1623-510x680.jpeg'],
    },
    {
      slug: 'neurons-dress',
      name: 'Neurons Dress',
      description: 'An electric silhouette that sparks attention. Intricate details and a commanding presence for any formal occasion.',
      categorySlug: 'prom-evening',
      price: 1500, stock: 8, sku: 'PE-NEU-006',
      isFeatured: true, rating: 4.7, reviewCount: 7,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_1641-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1649-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1647-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1651-scaled.jpeg'],
    },
    {
      slug: 'frida-dress',
      name: 'Frida Dress',
      description: 'Named for fearless femininity. A luxurious statement gown that blends artistry with wearable glamour.',
      categorySlug: 'prom-evening',
      price: 2000, stock: 5, sku: 'PE-FRI-007',
      isFeatured: true, isTrending: true, rating: 4.9, reviewCount: 11,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_9821-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9822-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9819-510x680.jpeg'],
    },
    {
      slug: 'paola-dress',
      name: 'Paola Dress',
      description: 'Italian-inspired elegance with a modern twist. Clean lines and luxurious fabric combine for effortless sophistication.',
      categorySlug: 'prom-evening',
      price: 1400, stock: 7, sku: 'PE-PAO-008',
      rating: 4.7, reviewCount: 9,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_5855-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5858-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5854-scaled.jpeg'],
    },
    {
      slug: 'eliza-dress',
      name: 'Eliza Dress',
      description: 'Timeless elegance redefined. A flowing silhouette with exquisite detailing for the modern woman who commands every room.',
      categorySlug: 'prom-evening',
      price: 1500, stock: 8, sku: 'PE-ELI-009',
      isFeatured: true, rating: 4.8, reviewCount: 13,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_5740-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5764-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5739-scaled.jpeg'],
    },
    {
      slug: 'miranda-dress',
      name: 'Miranda Dress',
      description: 'Structured sleeves meet a flowing body — a masterful balance of power and femininity for formal events and galas.',
      categorySlug: 'prom-evening',
      price: 1500, stock: 6, sku: 'PE-MIR-010',
      rating: 4.7, reviewCount: 8,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_5417-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5410-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5417-1-scaled.jpeg'],
    },
    {
      slug: 'lorna-dress',
      name: 'Lorna Dress',
      description: 'Show-stopping glamour for your most memorable night. Cascading layers and a dramatic silhouette that turns heads.',
      categorySlug: 'prom-evening',
      price: 1400, originalPrice: 2000, stock: 6, sku: 'PE-LOR-011',
      isFeatured: true, isTrending: true, rating: 4.9, reviewCount: 15,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_9003-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9004-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1565-510x886.jpeg'],
    },
    {
      slug: 'sidonia-dress',
      name: 'Sidonia Dress',
      description: 'The pinnacle of luxury evening wear. Intricate craftsmanship and a commanding silhouette for events where nothing but perfection will do.',
      categorySlug: 'prom-evening',
      price: 1750, originalPrice: 2500, stock: 4, sku: 'PE-SID-012',
      isFeatured: true, rating: 5.0, reviewCount: 19,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_4866-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4861-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4870-510x680.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4867-510x680.jpeg'],
    },
    {
      slug: 'tulip-dress',
      name: 'Tulip Dress',
      description: 'Blooming with elegance. A structured bodice meets a flared skirt inspired by nature\'s most dramatic flower.',
      categorySlug: 'prom-evening',
      price: 1610, originalPrice: 2300, stock: 5, sku: 'PE-TUL-013',
      isFeatured: true, isNew: true, rating: 4.8, reviewCount: 7,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_9895-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9888-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9896-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9897-scaled.jpeg'],
    },
    {
      slug: 'aaliyah-dress',
      name: 'Aaliyah Dress',
      description: 'Inspired by iconic feminine power. A fluid silhouette with subtle embellishments for an effortlessly glamorous look.',
      categorySlug: 'prom-evening',
      price: 1000, stock: 10, sku: 'PE-AAL-014',
      rating: 4.6, reviewCount: 6,
      images: ['https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg'],
    },
    {
      slug: 'zoie-dress',
      name: 'Zoie Dress',
      description: 'Playful meets polished. A dress that transitions effortlessly from prom to black-tie events.',
      categorySlug: 'prom-evening',
      price: 900, stock: 12, sku: 'PE-ZOI-015',
      rating: 4.5, reviewCount: 4,
      images: ['https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg'],
    },
    {
      slug: 'kaylee-dress',
      name: 'Kaylee Dress',
      description: 'Sweet sophistication with a modern edge. Perfect for prom, galas, and formal celebrations.',
      categorySlug: 'prom-evening',
      price: 900, stock: 11, sku: 'PE-KAY-016',
      rating: 4.6, reviewCount: 5,
      images: ['https://bykeerah.com/wp-content/uploads/2024/06/IMG_0196-600x800.jpeg'],
    },
    {
      slug: 'floria-dress',
      name: 'Floria Dress',
      description: 'A garden of elegance. Delicate floral-inspired details on a structured gown for the romantic at heart.',
      categorySlug: 'prom-evening',
      price: 1300, stock: 7, sku: 'PE-FLO-017',
      isFeatured: true, rating: 4.7, reviewCount: 10,
      images: ['https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg'],
    },
    {
      slug: 'davina-dress',
      name: 'Davina Dress',
      description: 'Understated luxury for the discerning woman. Clean lines and premium fabric for a timeless formal look.',
      categorySlug: 'prom-evening',
      price: 700, stock: 14, sku: 'PE-DAV-018',
      rating: 4.5, reviewCount: 3,
      images: ['https://bykeerah.com/wp-content/uploads/2024/07/556126C5-C750-42F9-9D80-2AD40C7E690E-scaled.jpeg'],
    },

    // ── Sale / Discounted ──
    {
      slug: 'amelia-dress',
      name: 'Amelia Dress',
      description: 'Classic elegance with a contemporary twist. Versatile enough for prom, galas, and formal evenings.',
      categorySlug: 'prom-evening',
      price: 420, originalPrice: 600, stock: 15, sku: 'PE-AME-019',
      rating: 4.5, reviewCount: 12,
      images: ['https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg'],
    },
    {
      slug: 'mabli-dress',
      name: 'Mabli Dress',
      description: 'Welsh for "loveable" — and this gown lives up to its name. Fluid lines and romantic detailing for your most special evening.',
      categorySlug: 'prom-evening',
      price: 1400, originalPrice: 2000, stock: 5, sku: 'PE-MAB-020',
      isFeatured: true, rating: 4.8, reviewCount: 14,
      images: ['https://bykeerah.com/wp-content/uploads/2023/10/65479511f1cfe.jpeg'],
    },
    {
      slug: 'pax-dress',
      name: 'Pax Dress',
      description: 'Peace meets power in this masterfully crafted gown. Structured bodice with a flowing skirt for effortless movement.',
      categorySlug: 'prom-evening',
      price: 1050, originalPrice: 1500, stock: 8, sku: 'PE-PAX-021',
      isTrending: true, rating: 4.7, reviewCount: 9,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg'],
    },
    {
      slug: 'perdita-dress',
      name: 'Perdita Dress',
      description: 'Shakespearean romance brought to life. A gown that tells a story with every detail, perfect for unforgettable evenings.',
      categorySlug: 'prom-evening',
      price: 1400, originalPrice: 2000, stock: 4, sku: 'PE-PER-022',
      isFeatured: true, rating: 4.9, reviewCount: 17,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg'],
    },
    {
      slug: 'jemma-dress',
      name: 'Jemma Dress',
      description: 'A gemstone come to life. Sparkling details and a figure-flattering cut for a night of pure glamour.',
      categorySlug: 'prom-evening',
      price: 910, originalPrice: 1300, stock: 9, sku: 'PE-JEM-023',
      rating: 4.6, reviewCount: 6,
      images: ['https://bykeerah.com/wp-content/uploads/2024/06/3F367CE7-3E8F-453B-B983-295C162C2561-600x750.jpeg'],
    },
    {
      slug: 'drew-dress',
      name: 'Drew Dress',
      description: 'Effortlessly cool meets red-carpet ready. A modern silhouette with luxurious finishing for the confident woman.',
      categorySlug: 'prom-evening',
      price: 1400, originalPrice: 2000, stock: 6, sku: 'PE-DRE-024',
      isFeatured: true, isNew: true, rating: 4.8, reviewCount: 8,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_9895-scaled.jpeg'],
    },
    {
      slug: 'kaia-dress',
      name: 'Kaia Dress',
      description: 'Supermodel-worthy elegance for real women. Sleek lines and premium fabric that drape beautifully.',
      categorySlug: 'prom-evening',
      price: 1260, originalPrice: 1800, stock: 7, sku: 'PE-KAI-025',
      isTrending: true, rating: 4.7, reviewCount: 11,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_4866-510x680.jpeg'],
    },

    // ── Midi Dresses ──
    {
      slug: 'iris-satin-midi',
      name: 'Iris Satin Midi',
      description: 'Understated luxury in satin. Effortlessly chic for upscale events, dinners, and occasions where less is always more.',
      categorySlug: 'midi',
      price: 350, stock: 18, sku: 'MD-IRI-001',
      rating: 4.6, reviewCount: 27,
      images: ['https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg'],
    },
    {
      slug: 'velvet-midi-dress',
      name: 'Velvet Midi Dress',
      description: 'Rich, textured velvet in a flattering midi silhouette. Exudes old-money elegance from sunset dinners to late-night galas.',
      categorySlug: 'midi',
      price: 420, stock: 14, sku: 'MD-VEL-002',
      rating: 4.7, reviewCount: 33,
      images: ['https://bykeerah.com/wp-content/uploads/2023/10/65479511f1cfe.jpeg'],
    },
    {
      slug: 'thomasin-dress',
      name: 'Thomasin Dress',
      description: 'Named for quiet strength. A refined midi silhouette with elegant details for the modern professional.',
      categorySlug: 'midi',
      price: 600, stock: 10, sku: 'MD-THO-003',
      rating: 4.5, reviewCount: 8,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9164-scaled.jpeg'],
    },
    {
      slug: 'rosamund-dress',
      name: 'Rosamund Dress',
      description: 'Rose-inspired elegance in midi form. A romantic silhouette with subtle floral undertones.',
      categorySlug: 'midi',
      price: 700, stock: 9, sku: 'MD-ROS-004',
      rating: 4.6, reviewCount: 7,
      images: ['https://bykeerah.com/wp-content/uploads/2026/03/DSC_9122-scaled.jpeg'],
    },
    {
      slug: 'lolanthe-dress',
      name: 'Lolanthe Dress',
      description: 'A midi silhouette that blends modern tailoring with feminine elegance. Versatile from office to evening.',
      categorySlug: 'midi',
      price: 1000, stock: 8, sku: 'MD-LOL-005',
      rating: 4.7, reviewCount: 5,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_5855-scaled.jpeg'],
    },

    // ── Mini Dresses ──
    {
      slug: 'minerva-dress',
      name: 'Minerva Dress',
      description: 'Goddess-worthy glamour in a mini silhouette. Bold, confident, and utterly unforgettable.',
      categorySlug: 'mini',
      price: 150, stock: 20, sku: 'MN-MIN-001',
      rating: 4.4, reviewCount: 9,
      images: ['https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg'],
    },
    {
      slug: 'greer-dress',
      name: 'Greer Dress',
      description: 'Short, chic, and endlessly versatile. A mini dress that works from brunch to after-party.',
      categorySlug: 'mini',
      price: 420, originalPrice: 600, stock: 15, sku: 'MN-GRE-002',
      rating: 4.5, reviewCount: 11,
      images: ['https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg'],
    },
    {
      slug: 'maryjay-dress',
      name: 'Maryjay Dress',
      description: 'Fun, flirty, and fashion-forward. A mini silhouette with playful detailing for the life of the party.',
      categorySlug: 'mini',
      price: 350, originalPrice: 500, stock: 18, sku: 'MN-MAR-003',
      rating: 4.4, reviewCount: 6,
      images: ['https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg'],
    },

    // ── Bridal ──
    {
      slug: 'allison-civil-wedding-midi',
      name: 'Allison Civil Wedding Midi',
      description: 'Elegant simplicity for the modern bride. Clean lines, a midi hemline, and premium fabric that photographs beautifully in any setting.',
      categorySlug: 'bridal',
      price: 500, stock: 8, sku: 'BR-ALI-001',
      isFeatured: true, rating: 5.0, reviewCount: 19,
      images: ['https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg', 'https://bykeerah.com/wp-content/uploads/2024/07/556126C5-C750-42F9-9D80-2AD40C7E690E-scaled.jpeg'],
    },
    {
      slug: 'petronella-dress',
      name: 'Petronella Bridal Dress',
      description: 'For the bride who dares to be different. A unique silhouette that redefines modern bridal elegance.',
      categorySlug: 'bridal',
      price: 1400, stock: 4, sku: 'BR-PET-002',
      isFeatured: true, rating: 4.9, reviewCount: 7,
      images: ['https://bykeerah.com/wp-content/uploads/2026/05/IMG_4861-510x680.jpeg'],
    },
  ]

  let upserted = 0
  for (const p of products) {
    const cat = catMap[p.categorySlug]
    if (!cat) continue
    const { categorySlug, ...data } = p
    await prisma.product.upsert({
      where: { slug: data.slug },
      update: { price: data.price, originalPrice: data.originalPrice || null, stock: data.stock, images: data.images },
      create: {
        ...data,
        categoryId: cat.id,
        description: data.description,
        originalPrice: data.originalPrice || null,
        isNew: data.isNew || false,
        isTrending: data.isTrending || false,
        isFeatured: data.isFeatured || false,
        sizes: SIZES,
        colors: COLORS,
      },
    })
    upserted++
  }
  console.log(`Products seeded: ${upserted}`)

  // ── Coupon ──────────────────────────────────────────────────────────────
  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10', description: '10% off — welcome gift',
      discountType: 'PERCENTAGE', discountValue: 10, maxDiscount: 500,
      minPurchase: 300, usageLimit: 100,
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
  console.log(`\nTotal products: ${upserted} real bykeerah.com pieces`)
}

seed().catch((e) => { console.error(e); process.exit(1) })
