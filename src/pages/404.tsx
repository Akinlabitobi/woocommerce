import React, { FC } from 'react'
import Link from 'next/link'
import Layout from '@/components/layout/Layout'

const Custom404: FC = () => {
  return (
    <Layout>
      <div className="flex items-center justify-center min-h-[calc(100vh-400px)]">
        <div className="text-center">
          <div className="mb-8">
            <h1 className="text-9xl font-serif font-bold text-luxury-accent mb-4">
              404
            </h1>
            <h2 className="text-4xl font-serif font-bold text-luxury-dark mb-4">
              Page Not Found
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              The page you're looking for doesn't exist or has been moved.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <Link href="/" className="px-8 py-3 bg-luxury-dark text-white font-bold rounded-lg hover:bg-gray-800 transition-all duration-300">
              Go Home
            </Link>
            <Link href="/shop" className="px-8 py-3 border-2 border-luxury-dark text-luxury-dark font-bold rounded-lg hover:bg-luxury-dark hover:text-white transition-all duration-300">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Custom404
