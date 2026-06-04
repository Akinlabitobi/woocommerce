import React, { FC, useState } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'

const AccountPage: FC = () => {
  const [activeTab, setActiveTab] = useState('profile')

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-serif font-bold text-luxury-dark mb-12">
          My Account
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-fit p-6">
            <nav className="space-y-2">
              {[
                { id: 'profile', label: 'Profile' },
                { id: 'orders', label: 'My Orders' },
                { id: 'addresses', label: 'Addresses' },
                { id: 'wishlist', label: 'Wishlist' },
                { id: 'loyalty', label: 'Loyalty Points' },
                { id: 'settings', label: 'Settings' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`block w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-luxury-accent text-black font-bold'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-4 font-semibold">
                Sign Out
              </button>
            </nav>
          </div>

          {/* Content Area */}
          <div className="md:col-span-3">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                <h2 className="text-2xl font-bold text-luxury-dark mb-6">Profile Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      defaultValue="Jane Doe"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-luxury-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      defaultValue="jane@example.com"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-luxury-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      defaultValue="+234 800 000 0000"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-luxury-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      WhatsApp
                    </label>
                    <input
                      type="tel"
                      defaultValue="+234 800 000 0000"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-luxury-accent"
                    />
                  </div>
                </div>

                <button className="px-8 py-3 bg-luxury-dark text-white font-bold rounded-lg hover:bg-gray-800 transition-all duration-300">
                  Save Changes
                </button>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-8 border-b border-gray-200">
                  <h2 className="text-2xl font-bold text-luxury-dark">My Orders</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left p-4 font-semibold text-gray-700">Order ID</th>
                        <th className="text-left p-4 font-semibold text-gray-700">Date</th>
                        <th className="text-left p-4 font-semibold text-gray-700">Total</th>
                        <th className="text-left p-4 font-semibold text-gray-700">Status</th>
                        <th className="text-left p-4 font-semibold text-gray-700">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[1, 2, 3].map((order) => (
                        <tr key={order} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="p-4 font-semibold">ORD-100{order}</td>
                          <td className="p-4 text-gray-600">Dec {order + 10}, 2024</td>
                          <td className="p-4 font-bold">${85000 * order}</td>
                          <td className="p-4">
                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                              Delivered
                            </span>
                          </td>
                          <td className="p-4">
                            <button className="text-luxury-accent hover:underline font-semibold">
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Loyalty Points Tab */}
            {activeTab === 'loyalty' && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                <h2 className="text-2xl font-bold text-luxury-dark mb-6">Loyalty Points</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-gradient-to-br from-luxury-accent to-yellow-500 text-black p-6 rounded-lg">
                    <p className="text-sm font-semibold opacity-90 mb-2">Current Balance</p>
                    <p className="text-4xl font-bold">2,450</p>
                    <p className="text-sm opacity-75 mt-2">Points</p>
                  </div>
                  <div className="bg-gray-100 p-6 rounded-lg">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Lifetime Points</p>
                    <p className="text-4xl font-bold text-luxury-dark">5,890</p>
                  </div>
                  <div className="bg-gray-100 p-6 rounded-lg">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Next Reward</p>
                    <p className="text-4xl font-bold text-luxury-dark">550</p>
                    <p className="text-xs text-gray-600 mt-1">points remaining</p>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-luxury-dark mb-4">Available Rewards</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { name: '₦5,000 Discount', points: '500' },
                    { name: 'Free Shipping', points: '300' },
                    { name: '₦10,000 Discount', points: '1000' },
                    { name: 'Exclusive Item Access', points: '750' },
                  ].map((reward, i) => (
                    <button key={i} className="border border-gray-300 p-4 rounded-lg text-left hover:border-luxury-accent hover:bg-luxury-rose transition-all">
                      <p className="font-bold text-luxury-dark">{reward.name}</p>
                      <p className="text-sm text-gray-600">{reward.points} points</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Placeholder for other tabs */}
            {!['profile', 'orders', 'loyalty'].includes(activeTab) && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
                <p className="text-gray-600 text-lg">Content for {activeTab} coming soon...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default AccountPage
