import React, { useState } from 'react'
import Link from 'next/link'
import Layout from '@/components/layout/Layout'
import { useCurrencyStore } from '@/store/currencyStore'

// ByKeerah products with real images from bykeerah.com
const gildedReignProducts = [
  {
    id: 'the-empress-echo',
    name: 'The Empress Echo',
    price: 210000,
    originalPrice: 300000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg',
    hoverImage: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8790-1-scaled.jpeg',
    href: '/product/the-empress-echo',
    badge: 'SALE',
  },
  {
    id: 'the-featherington-flora',
    name: 'The Featherington Flora',
    price: 140000,
    originalPrice: 200000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg',
    hoverImage: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9164-scaled.jpeg',
    href: '/product/the-featherington-flora',
    badge: 'SALE',
  },
  {
    id: 'the-sterling-schism',
    name: 'The Sterling Schism',
    price: 70000,
    originalPrice: 100000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9140-2-scaled.jpeg',
    hoverImage: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9122-scaled.jpeg',
    href: '/product/the-sterling-schism',
    badge: 'SALE',
  },
  {
    id: 'the-daphnes-desire',
    name: "The Daphne's Desire",
    price: 140000,
    originalPrice: 200000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg',
    hoverImage: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9020-510x637.jpeg',
    href: '/product/the-daphnes-desire',
    badge: 'SALE',
  },
]

const bestSellers = [
  {
    id: 'the-eloise-defiant',
    name: 'The Eloise Defiant',
    price: 175000,
    originalPrice: 250000,
    image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9359-scaled.jpeg',
    hoverImage: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8627-scaled.jpeg',
    href: '/product/the-eloise-defiant',
    badge: 'BEST SELLER',
  },
  {
    id: 'jeny-prom-dress',
    name: 'Jeny Embellished Prom Dress',
    price: 45500,
    originalPrice: 65000,
    image: 'https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg',
    hoverImage: 'https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg',
    href: '/product/jeny-prom-dress',
    badge: 'BEST SELLER',
  },
  {
    id: 'maira-sequin-dress',
    name: 'Maira Sequin Dress',
    price: 28000,
    originalPrice: 40000,
    image: 'https://bykeerah.com/wp-content/uploads/2024/06/3F367CE7-3E8F-453B-B983-295C162C2561-600x750.jpeg',
    hoverImage: 'https://bykeerah.com/wp-content/uploads/2024/06/IMG_0196-600x800.jpeg',
    href: '/product/maira-sequin-dress',
    badge: 'SALE',
  },
  {
    id: 'allison-civil-wedding-midi',
    name: 'Allison Civil Wedding Midi',
    price: 50000,
    originalPrice: null,
    image: 'https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg',
    hoverImage: 'https://bykeerah.com/wp-content/uploads/2024/07/556126C5-C750-42F9-9D80-2AD40C7E690E-scaled.jpeg',
    href: '/product/allison-civil-wedding-midi',
    badge: null,
  },
]

const categories = [
  { name: 'GILDED REIGN', href: '/shop?collection=gilded-reign', image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg' },
  { name: 'PROM & EVENING', href: '/shop?category=evening', image: 'https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg' },
  { name: 'MIDI DRESSES', href: '/shop?category=midi', image: 'https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg' },
  { name: 'BRIDAL', href: '/shop?category=bridal', image: 'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg' },
]

const testimonials = [
  { name: 'Adaeze O.', text: 'Absolutely stunning craftsmanship. The Empress Echo is everything I dreamed of for my gala. I received compliments all night long.', stars: 5 },
  { name: 'Fatima B.', text: 'ByKeerah exceeded every expectation. The quality is impeccable and the attention to detail is extraordinary. Worth every penny.', stars: 5 },
  { name: 'Chioma N.', text: 'My Jeny Prom Dress fit perfectly and made me feel like royalty. The team was so responsive and helpful throughout the process.', stars: 5 },
  { name: 'Blessing A.', text: "The Featherington Flora is a work of art. People couldn't stop staring. This is luxury fashion at its finest.", stars: 5 },
]

interface ProductCardItem {
  id: string
  name: string
  price: number
  originalPrice: number | null
  image: string
  hoverImage: string
  href: string
  badge: string | null
}

function ProductCard({ product }: { product: ProductCardItem }) {
  const [hovered, setHovered] = useState(false)
  const { fmt } = useCurrencyStore()
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  return (
    <Link href={product.href} className="group block">
      <div
        className="relative overflow-hidden bg-gray-50 mb-4"
        style={{ aspectRatio: '3/4' }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <img
          src={hovered && product.hoverImage ? product.hoverImage : product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {product.badge && (
          <div className="absolute top-3 left-3 bg-black text-white text-xs font-bold px-2 py-1 tracking-wider">
            {product.badge}
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button className="w-full bg-white text-black text-xs font-bold tracking-widest py-3 hover:bg-black hover:text-white transition-colors">
            VIEW PRODUCT
          </button>
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-1 tracking-wide">{product.name}</h3>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-black">
            {fmt(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-gray-400 line-through">
              {fmt(product.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

export default function Home() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [testimonialIndex, setTestimonialIndex] = useState(0)
  const { fmt } = useCurrencyStore()

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    setSubscribed(true)
  }

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative w-full bg-gray-100 overflow-hidden" style={{ height: '92vh', minHeight: '600px' }}>
        <img
          src="https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg"
          alt="Gilded Reign Collection"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-black bg-opacity-20" />
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-20 text-white text-center px-4">
          <p className="text-xs tracking-[0.4em] mb-4 font-light opacity-90">NEW COLLECTION</p>
          <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 tracking-tight">
            GILDED REIGN
          </h1>
          <p className="text-sm md:text-base font-light max-w-sm mb-10 opacity-90 tracking-wide">
            Where Renaissance royalty meets modern defiance
          </p>
          <Link
            href="/shop?collection=gilded-reign"
            className="border border-white text-white text-xs font-bold tracking-[0.3em] px-10 py-4 hover:bg-white hover:text-black transition-all duration-300"
          >
            SHOP THE COLLECTION
          </Link>
        </div>
      </section>

      {/* Marquee Strip */}
      <div className="bg-black text-white py-3 overflow-hidden">
        <div className="flex whitespace-nowrap" style={{ animation: 'marquee 20s linear infinite' }}>
          {Array(4).fill(['GILDED REIGN', 'PROM & EVENING WEAR', 'CUSTOM MEASUREMENTS', 'BRIDAL COLLECTION', 'FREE SHIPPING OVER ₦50K', 'NEW ARRIVALS']).flat().map((text, i) => (
            <span key={i} className="text-xs tracking-[0.3em] font-light mx-8">
              {text} <span className="mx-6 opacity-30">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* New Arrivals — Gilded Reign */}
      <section className="max-w-screen-xl mx-auto px-6 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs tracking-[0.4em] text-gray-400 mb-2">NEW ARRIVALS</p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-black">Gilded Reign</h2>
          </div>
          <Link href="/shop?collection=gilded-reign" className="text-xs font-bold tracking-widest text-black underline underline-offset-4 hover:opacity-60 transition-opacity hidden md:block">
            VIEW ALL
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {gildedReignProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        <div className="text-center mt-10 md:hidden">
          <Link href="/shop?collection=gilded-reign" className="text-xs font-bold tracking-widest text-black underline underline-offset-4">
            VIEW ALL
          </Link>
        </div>
      </section>

      {/* Category Tiles */}
      <section className="max-w-screen-xl mx-auto px-6 pb-20">
        <div className="mb-10">
          <p className="text-xs tracking-[0.4em] text-gray-400 mb-2">EXPLORE</p>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-black">Categories</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {categories.map((cat) => (
            <Link key={cat.name} href={cat.href} className="group relative overflow-hidden block" style={{ aspectRatio: '3/4' }}>
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-40 transition-all" />
              <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                <p className="text-xs font-bold tracking-[0.3em]">{cat.name}</p>
                <p className="text-xs tracking-widest opacity-70 mt-1">VIEW MORE →</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Full-width Banner */}
      <section className="relative overflow-hidden" style={{ height: '70vh', minHeight: '400px' }}>
        <img
          src="https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg"
          alt="ByKeerah Collection"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-black bg-opacity-30" />
        <div className="absolute inset-0 flex items-center justify-center text-white text-center px-4">
          <div>
            <p className="text-xs tracking-[0.5em] mb-4 opacity-80">CUSTOM DESIGN</p>
            <h2 className="text-4xl md:text-6xl font-serif font-bold mb-6">Made For You</h2>
            <p className="text-sm font-light max-w-md mx-auto mb-8 opacity-90">
              Every piece crafted to your exact measurements. Book a consultation to start your bespoke journey.
            </p>
            <Link
              href="/contact"
              className="border border-white text-white text-xs font-bold tracking-[0.3em] px-10 py-4 hover:bg-white hover:text-black transition-all duration-300 inline-block"
            >
              BOOK CONSULTATION
            </Link>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="max-w-screen-xl mx-auto px-6 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs tracking-[0.4em] text-gray-400 mb-2">MOST LOVED</p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-black">Best Sellers</h2>
          </div>
          <Link href="/shop" className="text-xs font-bold tracking-widest text-black underline underline-offset-4 hover:opacity-60 transition-opacity hidden md:block">
            VIEW ALL
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.4em] text-gray-400 mb-2">REVIEWS</p>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-black mb-12">Dressed by ByKeerah</h2>

          <div className="relative">
            <div className="min-h-[180px] flex flex-col items-center justify-center px-4 md:px-20">
              <div className="flex mb-4">
                {Array(5).fill(0).map((_, i) => (
                  <span key={i} className="text-black text-lg">★</span>
                ))}
              </div>
              <p className="text-gray-700 text-base md:text-lg font-light leading-relaxed mb-6 italic">
                "{testimonials[testimonialIndex].text}"
              </p>
              <p className="text-xs font-bold tracking-widest text-black">
                — {testimonials[testimonialIndex].name}
              </p>
            </div>

            {/* Dots */}
            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setTestimonialIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all ${i === testimonialIndex ? 'bg-black w-6' : 'bg-gray-300'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Second Banner — The Sterling Schism */}
      <section className="grid grid-cols-1 md:grid-cols-2">
        <div className="relative overflow-hidden" style={{ minHeight: '500px' }}>
          <img
            src="https://bykeerah.com/wp-content/uploads/2026/03/DSC_9140-2-scaled.jpeg"
            alt="The Sterling Schism"
            className="w-full h-full object-cover object-top"
          />
        </div>
        <div className="bg-gray-900 text-white flex items-center justify-center p-12 md:p-20">
          <div>
            <p className="text-xs tracking-[0.5em] text-gray-400 mb-4">GILDED REIGN</p>
            <h2 className="text-3xl md:text-5xl font-serif font-bold mb-4">The Sterling Schism</h2>
            <p className="text-sm font-light text-gray-300 leading-relaxed mb-3">
              A shimmering jewel-toned brocade suit featuring Renaissance-inspired gold embroidery and modern structural lines.
            </p>
            <p className="text-lg font-bold mb-8">
              {fmt(70000)} <span className="text-sm text-gray-400 line-through ml-2">{fmt(100000)}</span>
            </p>
            <Link href="/product/the-sterling-schism"
              className="border border-white text-white text-xs font-bold tracking-[0.3em] px-8 py-3 hover:bg-white hover:text-black transition-all duration-300 inline-block">
              VIEW PRODUCT
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-white border-t border-gray-100 py-20 px-6">
        <div className="max-w-xl mx-auto text-center">
          <p className="text-xs tracking-[0.4em] text-gray-400 mb-2">STAY TUNED</p>
          <h2 className="text-3xl font-serif font-bold text-black mb-3">Join Our Community</h2>
          <p className="text-sm text-gray-500 mb-8">
            Get first access to new collections, exclusive offers, and styling inspiration.
          </p>
          {subscribed ? (
            <p className="text-sm font-medium text-black tracking-widest">THANK YOU FOR SUBSCRIBING ✓</p>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="text"
                placeholder="First and Last Name"
                className="flex-1 border-b border-gray-300 pb-3 text-sm focus:outline-none focus:border-black transition-colors text-center sm:text-left"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                required
                className="flex-1 border-b border-gray-300 pb-3 text-sm focus:outline-none focus:border-black transition-colors text-center sm:text-left"
              />
              <button
                type="submit"
                className="bg-black text-white text-xs font-bold tracking-widest px-8 py-3 hover:bg-gray-800 transition-colors flex-shrink-0"
              >
                SUBSCRIBE
              </button>
            </form>
          )}
        </div>
      </section>

      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </Layout>
  )
}
