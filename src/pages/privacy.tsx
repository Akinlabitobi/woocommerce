import React, { FC } from 'react'
import Layout from '@/components/layout/Layout'

const PrivacyPage: FC = () => {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-serif font-bold text-luxury-dark mb-4">Privacy Policy</h1>
        <p className="text-gray-500 mb-12">Last updated: January 2025</p>

        <div className="space-y-8 text-gray-700">
          {[
            {
              title: '1. Information We Collect',
              body: 'We collect information you provide directly, including name, email, phone number, shipping address, and payment information. We also collect usage data such as pages viewed and items purchased.',
            },
            {
              title: '2. How We Use Your Information',
              body: 'We use your information to process orders, send order updates, provide customer support, improve our services, and send promotional communications (with your consent).',
            },
            {
              title: '3. Sharing of Information',
              body: 'We do not sell your personal information. We share data with trusted service providers (payment processors, shipping partners) only as necessary to fulfill your orders.',
            },
            {
              title: '4. Cookies',
              body: 'We use cookies to enhance your experience, maintain your cart, and analyze site traffic. You can control cookies through your browser settings, though this may affect site functionality.',
            },
            {
              title: '5. Data Security',
              body: 'We implement industry-standard security measures to protect your data. However, no method of transmission over the internet is 100% secure. We cannot guarantee absolute security.',
            },
            {
              title: '6. Your Rights',
              body: 'You have the right to access, correct, or delete your personal data. You may also opt out of marketing communications at any time. Contact us at privacy@bykeerah.com for any data requests.',
            },
            {
              title: '7. Data Retention',
              body: 'We retain your data for as long as necessary to fulfill the purposes outlined in this policy, or as required by law.',
            },
            {
              title: '8. Contact Us',
              body: 'If you have questions about this Privacy Policy, please contact us at privacy@bykeerah.com or through our contact page.',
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

export default PrivacyPage
