import React, { FC, useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useUI } from '@/store'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useCurrencyStore } from '@/store/currencyStore'
import { CURRENCIES, COUNTRIES, type Country } from '@/lib/currencies'

const Header: FC = () => {
  const { toggleCart, isMobileMenuOpen, toggleMobileMenu } = useUI()
  const { isAuthenticated } = useAuthStore()
  const { items } = useCartStore()
  const { currencyCode, country, setCountry, setCurrency } = useCurrencyStore()
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0)

  const [searchOpen, setSearchOpen] = useState(false)
  const [switcherOpen, setSwitcherOpen] = useState(false)
  const [tab, setTab] = useState<'country' | 'currency'>('country')
  const [countrySearch, setCountrySearch] = useState('')
  const switcherRef = useRef<HTMLDivElement>(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false)
        setCountrySearch('')
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const navLinks = [
    { label: 'SHOP ALL', href: '/shop' },
    { label: 'GILDED REIGN', href: '/shop?collection=gilded-reign' },
    { label: 'PROM & EVENING', href: '/shop?category=prom-evening' },
    { label: 'BRIDAL', href: '/shop?category=bridal' },
    { label: 'SALE', href: '/shop?sale=true' },
    { label: 'CONTACT', href: '/contact' },
  ]

  const filteredCountries = COUNTRIES.filter((c) =>
    countrySearch === '' ||
    c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
    c.code.toLowerCase().includes(countrySearch.toLowerCase())
  )

  const currency = CURRENCIES[currencyCode]

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-black text-white text-xs text-center py-2 px-4 tracking-widest overflow-hidden">
        <div className="flex whitespace-nowrap animate-marquee gap-16 inline-flex">
          {['FREE SHIPPING ON ORDERS OVER $100', 'GILDED REIGN COLLECTION — SHOP NOW', 'CUSTOM MEASUREMENTS AVAILABLE', 'NEW ARRIVALS WEEKLY', 'FREE SHIPPING ON ORDERS OVER $100', 'GILDED REIGN COLLECTION — SHOP NOW', 'CUSTOM MEASUREMENTS AVAILABLE', 'NEW ARRIVALS WEEKLY'].map((text, i) => (
            <span key={i} className="mr-16">{text}</span>
          ))}
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="max-w-screen-xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-8">

            {/* Left: Mobile menu + Desktop Nav */}
            <div className="flex items-center gap-6 flex-1">
              <button onClick={toggleMobileMenu} className="md:hidden">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              <nav className="hidden md:flex items-center gap-7">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-xs font-medium tracking-widest text-gray-800 hover:text-black transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Center: Logo */}
            <Link href="/" className="flex-shrink-0">
              <span className="text-2xl font-serif font-bold tracking-tight text-black">
                ByKeerah
              </span>
            </Link>

            {/* Right: Icons */}
            <div className="flex items-center gap-3 flex-1 justify-end">
              {/* Currency / Country Switcher */}
              <div className="relative" ref={switcherRef}>
                <button
                  onClick={() => { setSwitcherOpen(!switcherOpen); setTab('country') }}
                  className="hidden sm:flex items-center gap-1.5 text-xs text-gray-600 hover:text-black transition-colors px-2 py-1 border border-gray-200 hover:border-gray-400"
                  title="Change country & currency"
                >
                  <span className="text-sm leading-none">{country.flag}</span>
                  <span className="font-medium tracking-wider">{currencyCode}</span>
                  <svg className={`w-3 h-3 transition-transform ${switcherOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {switcherOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 shadow-xl z-50">
                    {/* Tabs */}
                    <div className="flex border-b border-gray-100">
                      {(['country', 'currency'] as const).map((t) => (
                        <button
                          key={t}
                          onClick={() => setTab(t)}
                          className={`flex-1 py-3 text-[10px] font-bold tracking-widest transition-colors ${
                            tab === t ? 'border-b-2 border-black text-black' : 'text-gray-400 hover:text-black'
                          }`}
                        >
                          {t === 'country' ? 'COUNTRY' : 'CURRENCY'}
                        </button>
                      ))}
                    </div>

                    {tab === 'country' && (
                      <div>
                        <div className="px-4 pt-3 pb-2">
                          <input
                            type="text"
                            autoFocus
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            placeholder="Search country..."
                            className="w-full text-xs border-b border-gray-200 pb-2 focus:outline-none focus:border-black"
                          />
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                          {filteredCountries.map((c) => (
                            <button
                              key={c.code}
                              onClick={() => {
                                setCountry(c)
                                setSwitcherOpen(false)
                                setCountrySearch('')
                              }}
                              className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 transition-colors ${
                                country.code === c.code ? 'bg-gray-50' : ''
                              }`}
                            >
                              <span className="text-lg leading-none w-6 text-center">{c.flag}</span>
                              <span className="text-xs text-gray-800 flex-1">{c.name}</span>
                              <span className="text-[10px] font-bold text-gray-400 tracking-wider">{c.currencyCode}</span>
                              {country.code === c.code && (
                                <svg className="w-3.5 h-3.5 text-black flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {tab === 'currency' && (
                      <div className="max-h-72 overflow-y-auto">
                        {Object.values(CURRENCIES).map((c) => (
                          <button
                            key={c.code}
                            onClick={() => {
                              setCurrency(c.code)
                              setSwitcherOpen(false)
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 transition-colors ${
                              currencyCode === c.code ? 'bg-gray-50' : ''
                            }`}
                          >
                            <span className="text-lg leading-none w-6 text-center">{c.flag}</span>
                            <span className="text-xs font-medium text-gray-800 w-10">{c.code}</span>
                            <span className="text-xs text-gray-500 flex-1">{c.name}</span>
                            <span className="text-xs font-bold text-gray-400">{c.symbol}</span>
                            {currencyCode === c.code && (
                              <svg className="w-3.5 h-3.5 text-black flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="border-t border-gray-100 px-4 py-3">
                      <p className="text-[10px] text-gray-400 leading-relaxed">
                        Prices are converted for display. All transactions are processed in NGN.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Search */}
              <button onClick={() => setSearchOpen(!searchOpen)} className="p-1 hover:opacity-60 transition-opacity">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>

              {/* Wishlist */}
              <Link href="/wishlist" className="p-1 hover:opacity-60 transition-opacity">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </Link>

              {/* Account */}
              <Link href={isAuthenticated ? '/account' : '/login'} className="p-1 hover:opacity-60 transition-opacity">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>

              {/* Cart */}
              <Link href="/cart" className="p-1 hover:opacity-60 transition-opacity relative">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div className="border-t border-gray-100 bg-white px-6 py-4">
            <div className="max-w-screen-xl mx-auto flex gap-3">
              <input
                type="text"
                autoFocus
                placeholder="Search for products..."
                className="flex-1 border-b border-gray-300 pb-2 text-sm focus:outline-none focus:border-black transition-colors"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    window.location.href = `/shop?search=${(e.target as HTMLInputElement).value}`
                  }
                }}
              />
              <button onClick={() => setSearchOpen(false)} className="text-xs text-gray-500 hover:text-black tracking-widest">
                CLOSE
              </button>
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white">
            <nav className="flex flex-col px-6 py-4 gap-5">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium tracking-widest text-gray-800"
                  onClick={toggleMobileMenu}
                >
                  {link.label}
                </Link>
              ))}

              {/* Mobile currency picker */}
              <div className="pt-2 border-t border-gray-100">
                <p className="text-[10px] font-bold tracking-widest text-gray-400 mb-3">COUNTRY & CURRENCY</p>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {COUNTRIES.slice(0, 6).map((c) => (
                    <button
                      key={c.code}
                      onClick={() => setCountry(c)}
                      className={`flex items-center gap-2 px-3 py-2 border text-left transition-colors ${
                        country.code === c.code ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <span>{c.flag}</span>
                      <span className="text-xs">{c.name}</span>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.values(CURRENCIES).map((c) => (
                    <button
                      key={c.code}
                      onClick={() => setCurrency(c.code)}
                      className={`px-3 py-1.5 text-xs font-bold tracking-wider border transition-colors ${
                        currencyCode === c.code ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                      }`}
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 flex gap-4">
                <Link href={isAuthenticated ? '/account' : '/login'} className="text-xs tracking-widest text-gray-600">
                  {isAuthenticated ? 'MY ACCOUNT' : 'LOGIN / REGISTER'}
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  )
}

export default Header
