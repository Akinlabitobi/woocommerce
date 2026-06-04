/**
 * WhatsApp notification system.
 * Currently sends via wa.me links (logged) and is Twilio-ready.
 * Replace PROVIDER === 'twilio' block with real credentials to go live.
 */
import { prisma } from './prisma'

const PROVIDER = process.env.WHATSAPP_PROVIDER || 'log' // 'log' | 'twilio'
const ADMIN_WHATSAPP = process.env.ADMIN_WHATSAPP || ''

// ── Template Messages ────────────────────────────────────────────────────────

export const templates = {
  orderConfirmed: (orderNumber: string, total: string) =>
    `👗 *ByKeerah Order Confirmed!*\n\nYour order *${orderNumber}* for *${total}* has been confirmed.\n\nA dedicated stylist will reach out within 24 hours.\n\nThank you for choosing ByKeerah! ✨`,

  orderPacked: (orderNumber: string) =>
    `📦 *Your Order is Packed!*\n\nOrder *${orderNumber}* has been packed and is ready for dispatch.\n\nWe'll notify you once it's on the way! 🚀`,

  orderShipped: (orderNumber: string, trackingNumber: string) =>
    `🚚 *Your Order is On the Way!*\n\nOrder *${orderNumber}* has been dispatched.\n\nTracking: *${trackingNumber}*\n\nExpected delivery within 2–5 business days.`,

  orderDelivered: (orderNumber: string) =>
    `✅ *Order Delivered!*\n\nYour ByKeerah order *${orderNumber}* has been delivered.\n\nWe hope you love it! Please leave us a review. 💖`,

  customOrderReceived: (orderNumber: string) =>
    `✂️ *Custom Order Received!*\n\nYour custom tailoring order *${orderNumber}* has been received.\n\nOur team will review your requirements and confirm within 24 hours.`,

  customOrderDepositRequired: (orderNumber: string, depositAmount: string) =>
    `💳 *Deposit Required*\n\nTo begin your custom order *${orderNumber}*, a deposit of *${depositAmount}* is required.\n\nReply to this message or visit your account to pay.`,

  customOrderStageUpdate: (orderNumber: string, stage: string, notes?: string) =>
    `🧵 *Custom Order Update*\n\nOrder *${orderNumber}* is now at stage:\n*${stage}*\n${notes ? `\nNote: ${notes}` : ''}\n\nTrack your order in your account. 👗`,

  balanceRequested: (orderNumber: string, balanceDue: string) =>
    `💰 *Balance Payment Required*\n\nYour custom order *${orderNumber}* is almost ready!\n\nBalance due: *${balanceDue}*\n\nPlease complete payment so we can dispatch your order.`,

  abandonedCart: (productName: string) =>
    `🛒 *Don't forget your ByKeerah pieces!*\n\nYou left *${productName}* in your bag.\n\nShop now before it sells out → bykeerah.com/cart`,

  reviewRequest: (orderNumber: string) =>
    `⭐ *How was your ByKeerah experience?*\n\nOrder *${orderNumber}* was delivered. We'd love your feedback!\n\nLeave a review → bykeerah.com/account`,

  adminNewOrder: (orderNumber: string, customer: string, total: string) =>
    `🔔 *New Order Received*\n\nOrder: *${orderNumber}*\nCustomer: *${customer}*\nTotal: *${total}*\n\nLog in to process: bykeerah.com/admin/orders`,
}

// ── Send Function ────────────────────────────────────────────────────────────

export async function sendWhatsApp(
  to: string,
  message: string,
  options?: { orderId?: string; customOrderId?: string; templateId?: string }
) {
  if (!to) {
    console.warn('[WhatsApp] No recipient phone number provided')
    return
  }

  const phone = to.replace(/\D/g, '') // strip non-digits
  const encoded = encodeURIComponent(message)

  // Log the notification regardless of provider
  console.log(`[WhatsApp → ${phone}]: ${message.slice(0, 80)}...`)

  try {
    // Store notification record in DB
    await prisma.notification.create({
      data: {
        orderId: options?.orderId ?? null,
        customOrderId: options?.customOrderId ?? null,
        recipientPhone: phone,
        channel: 'WHATSAPP',
        status: 'PENDING',
        message,
        templateId: options?.templateId,
      },
    })
  } catch (e) {
    console.error('[WhatsApp] Failed to save notification record:', e)
  }

  if (PROVIDER === 'twilio') {
    // Twilio WhatsApp integration — fill credentials in .env.local:
    // TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM
    try {
      const sid = process.env.TWILIO_ACCOUNT_SID
      const token = process.env.TWILIO_AUTH_TOKEN
      const from = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886'
      if (!sid || !token) throw new Error('Twilio credentials not set')

      const body = new URLSearchParams({
        From: from,
        To: `whatsapp:+${phone}`,
        Body: message,
      })
      const resp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      })
      const result = await resp.json()
      if (result.error_code) throw new Error(result.message)

      await prisma.notification.updateMany({
        where: { recipientPhone: phone, status: 'PENDING' },
        data: { status: 'SENT', sentAt: new Date() },
      })
    } catch (err: any) {
      console.error('[WhatsApp Twilio error]', err.message)
      await prisma.notification.updateMany({
        where: { recipientPhone: phone, status: 'PENDING' },
        data: { status: 'FAILED', errorMessage: err.message },
      })
    }
    return
  }

  // Default: log mode — generate wa.me link for manual sending / testing
  const waLink = `https://wa.me/${phone}?text=${encoded}`
  console.log(`[WhatsApp wa.me link]: ${waLink}`)

  // Mark as sent in log mode (it's "sent" via wa.me redirect)
  setImmediate(async () => {
    try {
      await prisma.notification.updateMany({
        where: { recipientPhone: phone, status: 'PENDING' },
        data: { status: 'SENT', sentAt: new Date() },
      })
    } catch {}
  })
}

// ── Convenience wrappers ─────────────────────────────────────────────────────

export async function notifyOrderConfirmed(order: {
  id: string; orderNumber: string; total: number; phone: string; whatsapp?: string | null
}) {
  const phone = order.whatsapp || order.phone
  const total = `$${order.total.toLocaleString()}`
  await sendWhatsApp(phone, templates.orderConfirmed(order.orderNumber, total), { orderId: order.id })
  // Notify admin
  if (ADMIN_WHATSAPP) {
    await sendWhatsApp(ADMIN_WHATSAPP, templates.adminNewOrder(order.orderNumber, phone, total))
  }
}

export async function notifyOrderShipped(order: {
  id: string; orderNumber: string; phone: string; whatsapp?: string | null; trackingNumber: string
}) {
  await sendWhatsApp(
    order.whatsapp || order.phone,
    templates.orderShipped(order.orderNumber, order.trackingNumber),
    { orderId: order.id }
  )
}

export async function notifyOrderDelivered(order: {
  id: string; orderNumber: string; phone: string; whatsapp?: string | null
}) {
  await sendWhatsApp(
    order.whatsapp || order.phone,
    templates.orderDelivered(order.orderNumber),
    { orderId: order.id }
  )
}

export async function notifyCustomStageUpdate(customOrder: {
  id: string; orderNumber: string; phone: string; whatsapp?: string | null
}, stage: string, notes?: string) {
  await sendWhatsApp(
    customOrder.whatsapp || customOrder.phone,
    templates.customOrderStageUpdate(customOrder.orderNumber, stage, notes),
    { customOrderId: customOrder.id }
  )
}

export async function notifyBalanceRequired(customOrder: {
  id: string; orderNumber: string; phone: string; whatsapp?: string | null; balanceDue: number
}) {
  await sendWhatsApp(
    customOrder.whatsapp || customOrder.phone,
    templates.balanceRequested(customOrder.orderNumber, `$${customOrder.balanceDue.toLocaleString()}`),
    { customOrderId: customOrder.id }
  )
}
