import React, { FC, useState } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'

const faqs = [
  {
    q: 'What payment methods do you accept?',
    a: 'We accept Paystack, Flutterwave, and Bank Transfer. All online payments are secured with industry-standard encryption.',
  },
  {
    q: 'How long does delivery take?',
    a: 'Standard delivery within Nigeria takes 3–7 business days. International orders typically arrive in 10–21 business days depending on location.',
  },
  {
    q: 'Do you offer free shipping?',
    a: 'Yes! Orders over ₦50,000 qualify for free shipping within Nigeria. International shipping rates vary by destination.',
  },
  {
    q: 'What is your return policy?',
    a: 'We offer a 30-day return policy on unused items in their original condition. Custom orders are non-refundable. See our Terms & Conditions for full details.',
  },
  {
    q: 'How do I track my order?',
    a: 'Once your order ships, you will receive a tracking number via email and WhatsApp. You can also view order status in your account dashboard.',
  },
  {
    q: 'Can I modify my order after placing it?',
    a: 'Orders can be modified within 2 hours of placement. After that, please contact us immediately and we will do our best to help.',
  },
  {
    q: 'How do custom measurements work?',
    a: 'During checkout, you can specify custom measurements in the special notes section. Our team will contact you if clarification is needed.',
  },
  {
    q: 'Do you have a loyalty rewards program?',
    a: 'Yes! You earn 1 loyalty point for every ₦100 spent. Points can be redeemed for discounts on future purchases.',
  },
  {
    q: 'How do I contact customer support?',
    a: 'You can reach us via email at hello@bykeerah.com, WhatsApp at +234 800 000 0000, or through our Contact page.',
  },
]

const FaqPage: FC = () => {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <Layout>
      <section className="bg-luxury-dark text-white py-16 px-4 text-center">
        <h1 className="text-5xl font-serif font-bold mb-4">Frequently Asked Questions</h1>
        <p className="text-gray-300 max-w-xl mx-auto">
          Everything you need to know about shopping with ByKeerah.
        </p>
      </section>

      <div className="max-w-3xl mx-auto px-4 py-20">
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                className="w-full text-left p-6 flex justify-between items-center hover:bg-gray-50 transition-colors"
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className="font-semibold text-luxury-dark pr-4">{faq.q}</span>
                <span className="text-luxury-accent text-xl flex-shrink-0">{open === i ? '−' : '+'}</span>
              </button>
              {open === i && (
                <div className="px-6 pb-6 text-gray-600 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-gray-600 mb-4">Still have questions?</p>
          <Link href="/contact" className="px-8 py-3 bg-luxury-dark text-white font-bold rounded-lg hover:bg-gray-800 transition-all">
            Contact Us
          </Link>
        </div>
      </div>
    </Layout>
  )
}

export default FaqPage
