import React, { FC } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'

const AboutPage: FC = () => {
  return (
    <Layout>
      {/* Hero */}
      <section className="bg-luxury-dark text-white py-24 px-4 text-center">
        <h1 className="text-5xl font-serif font-bold mb-4">About ByKeerah</h1>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Where luxury meets craftsmanship — redefining African fashion for the modern world.
        </p>
      </section>

      {/* Story */}
      <section className="max-w-4xl mx-auto px-4 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-serif font-bold text-luxury-dark mb-6">Our Story</h2>
            <p className="text-gray-600 mb-4 leading-relaxed">
              ByKeerah was born from a passion for luxury fashion and a deep appreciation for the rich
              tapestry of African craftsmanship. Founded with the vision of making premium fashion
              accessible to discerning customers worldwide, we curate pieces that speak to sophistication
              and cultural pride.
            </p>
            <p className="text-gray-600 mb-4 leading-relaxed">
              Every piece in our collection is thoughtfully selected and crafted to the highest standards,
              ensuring that our customers always receive the finest quality in every stitch, every fabric,
              and every detail.
            </p>
            <p className="text-gray-600 leading-relaxed">
              We believe that fashion is not just about clothing — it's an expression of identity, culture,
              and excellence. At ByKeerah, we celebrate all three.
            </p>
          </div>
          <div className="bg-luxury-rose rounded-2xl p-12 text-center">
            <div className="text-6xl font-serif font-bold text-luxury-dark mb-4">BK</div>
            <p className="text-gray-600 font-medium">Premium Luxury Fashion</p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-gray-50 py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-serif font-bold text-luxury-dark text-center mb-12">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'Quality', desc: 'We never compromise on the quality of our materials or craftsmanship. Every piece is a testament to excellence.' },
              { title: 'Authenticity', desc: 'Our designs are rooted in authenticity — celebrating culture while embracing modern aesthetics and global trends.' },
              { title: 'Customer First', desc: 'Your satisfaction is our priority. From browsing to delivery, we ensure every experience exceeds expectations.' },
            ].map((value) => (
              <div key={value.title} className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
                <h3 className="text-2xl font-bold text-luxury-dark mb-4">{value.title}</h3>
                <p className="text-gray-600 leading-relaxed">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: '500+', label: 'Premium Products' },
              { number: '10K+', label: 'Happy Customers' },
              { number: '50+', label: 'Countries Served' },
              { number: '5★', label: 'Average Rating' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-4xl font-bold text-luxury-dark mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-luxury-dark text-white py-20 px-4 text-center">
        <h2 className="text-4xl font-serif font-bold mb-4">Experience Luxury Fashion</h2>
        <p className="text-gray-300 mb-8 max-w-xl mx-auto">
          Browse our curated collection and find pieces that speak to your style.
        </p>
        <Link href="/shop" className="px-8 py-4 bg-luxury-accent text-black font-bold rounded-lg hover:bg-opacity-90 transition-all">
          Shop Now
        </Link>
      </section>
    </Layout>
  )
}

export default AboutPage
