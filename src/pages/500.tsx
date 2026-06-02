import React, { FC } from 'react'
import Link from 'next/link'
import Layout from '@/components/layout/Layout'

const Custom500: FC = () => {
  return (
    <Layout>
      <div className="flex items-center justify-center min-h-[calc(100vh-400px)]">
        <div className="text-center">
          <div className="mb-8">
            <h1 className="text-9xl font-serif font-bold text-red-600 mb-4">
              500
            </h1>
            <h2 className="text-4xl font-serif font-bold text-luxury-dark mb-4">
              Server Error
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Something went wrong on our end. Please try again later.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button onClick={() => window.location.reload()} className="px-8 py-3 bg-luxury-dark text-white font-bold rounded-lg hover:bg-gray-800 transition-all duration-300">
              Retry
            </button>
            <Link href="/" className="px-8 py-3 border-2 border-luxury-dark text-luxury-dark font-bold rounded-lg hover:bg-luxury-dark hover:text-white transition-all duration-300">
              Go Home
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Custom500
