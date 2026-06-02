import React, { FC } from 'react'
import Layout from '@/components/layout/Layout'

const TermsPage: FC = () => {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-serif font-bold text-luxury-dark mb-4">Terms & Conditions</h1>
        <p className="text-gray-500 mb-12">Last updated: January 2025</p>

        <div className="prose max-w-none space-y-8 text-gray-700">
          {[
            {
              title: '1. Acceptance of Terms',
              body: 'By accessing or using the ByKeerah website and services, you agree to be bound by these Terms & Conditions. If you disagree with any part of these terms, please do not use our services.',
            },
            {
              title: '2. Products & Ordering',
              body: 'All products are subject to availability. We reserve the right to discontinue any product at any time. Orders are confirmed upon payment receipt. We strive to display product colors and details accurately, but slight variations may occur.',
            },
            {
              title: '3. Pricing',
              body: 'All prices are displayed in Nigerian Naira (NGN) unless otherwise stated. We reserve the right to change prices at any time. Prices in effect at the time of order placement apply.',
            },
            {
              title: '4. Shipping & Delivery',
              body: 'Delivery times are estimates and not guaranteed. We are not responsible for delays caused by customs, weather, or other circumstances beyond our control. Risk of loss passes to you upon delivery.',
            },
            {
              title: '5. Returns & Refunds',
              body: 'Items may be returned within 30 days of delivery if unused and in original condition. Custom orders are non-refundable. Refunds are processed within 7–14 business days. Shipping costs are non-refundable.',
            },
            {
              title: '6. Intellectual Property',
              body: 'All content on this website — including images, text, and designs — is the property of ByKeerah. Unauthorized use, reproduction, or distribution is strictly prohibited.',
            },
            {
              title: '7. Privacy',
              body: 'Your use of our services is also governed by our Privacy Policy. By using our services, you consent to our collection and use of your data as described therein.',
            },
            {
              title: '8. Limitation of Liability',
              body: 'ByKeerah shall not be liable for any indirect, incidental, or consequential damages arising from your use of our products or services. Our total liability shall not exceed the amount paid for the specific order.',
            },
          ].map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-bold text-luxury-dark mb-3">{section.title}</h2>
              <p className="leading-relaxed">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </Layout>
  )
}

export default TermsPage
