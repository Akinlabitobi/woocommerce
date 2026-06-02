import React, { FC, useState } from 'react'
import Link from 'next/link'
import Layout from '@/components/layout/Layout'

const ForgotPasswordPage: FC = () => {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // Placeholder — wire to email reset API when configured
    await new Promise((r) => setTimeout(r, 1000))
    setSubmitted(true)
    setLoading(false)
  }

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-[calc(100vh-400px)] px-4">
        <div className="w-full max-w-md">
          <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-200">
            <Link href="/login" className="text-sm text-luxury-accent hover:underline mb-6 block">
              ← Back to Login
            </Link>

            <h1 className="text-3xl font-serif font-bold text-luxury-dark mb-2">
              Reset Password
            </h1>
            <p className="text-gray-600 mb-8">
              Enter your email address and we'll send you a reset link.
            </p>

            {submitted ? (
              <div className="bg-green-50 border border-green-200 text-green-800 p-6 rounded-lg text-center">
                <div className="text-3xl mb-3">✉</div>
                <h3 className="font-bold mb-1">Check your email</h3>
                <p className="text-sm text-green-700">
                  If an account exists for <strong>{email}</strong>, you'll receive a reset link shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-luxury-accent transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-luxury-dark text-white font-bold rounded-lg hover:bg-gray-800 transition-all disabled:opacity-60"
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default ForgotPasswordPage
