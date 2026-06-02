import type { NextApiRequest, NextApiResponse } from 'next'

// In-memory store for settings (persists during server session)
// For production, these should be stored in DB or env vars
let currentSettings = {
  storeName: 'ByKeerah',
  storeEmail: 'hello@bykeerah.com',
  storePhone: '',
  whatsapp: '',
  freeShippingThreshold: 50000,
  shippingCost: 2500,
  taxRate: 0,
  currency: 'NGN',
  bankName: process.env.BANK_NAME || 'First Bank of Nigeria',
  bankAccount: process.env.BANK_ACCOUNT_NUMBER || '0123456789',
  bankAccountName: process.env.BANK_ACCOUNT_NAME || 'ByKeerah Limited',
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    return res.status(200).json({ success: true, data: currentSettings, statusCode: 200 })
  }

  if (req.method === 'POST') {
    const updates = req.body
    currentSettings = { ...currentSettings, ...updates }
    return res.status(200).json({ success: true, data: currentSettings, message: 'Settings saved', statusCode: 200 })
  }

  return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
}
