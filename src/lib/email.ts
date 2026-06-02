import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@bykeerah.com'
export const FROM_EMAIL = process.env.SMTP_FROM || '"ByKeerah" <noreply@bykeerah.com>'

export async function sendEmail(to: string, subject: string, html: string) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('[Email] SMTP not configured — skipping email to', to)
    return
  }
  await transporter.sendMail({ from: FROM_EMAIL, to, subject, html })
}

export function buildInvoiceHtml(order: {
  orderNumber: string
  invoiceNumber: string
  invoiceDate: string
  customerName: string
  customerEmail: string
  customerPhone: string
  shippingAddress: Record<string, string>
  items: { name: string; quantity: number; size: string; color: string; unitPrice: number; totalPrice: number }[]
  subtotal: number
  shippingCost: number
  discount: number
  tax: number
  total: number
}) {
  const rows = order.items
    .map(
      (item) => `
    <tr>
      <td style="padding:12px 16px;border-bottom:1px solid #f0ede8;font-size:14px;color:#3d4a52;">${item.name}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #f0ede8;font-size:14px;color:#3d4a52;text-align:center;">${item.size} / ${item.color}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #f0ede8;font-size:14px;color:#3d4a52;text-align:center;">${item.quantity}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #f0ede8;font-size:14px;color:#3d4a52;text-align:right;">₦${item.unitPrice.toLocaleString()}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #f0ede8;font-size:14px;color:#3d4a52;text-align:right;font-weight:600;">₦${item.totalPrice.toLocaleString()}</td>
    </tr>`
    )
    .join('')

  const addr = order.shippingAddress
  const addressLine = [addr.street, addr.city, addr.state, addr.country].filter(Boolean).join(', ')

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Invoice ${order.invoiceNumber}</title>
</head>
<body style="margin:0;padding:0;background:#f4f6f7;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f7;padding:40px 0;">
    <tr>
      <td>
        <table width="620" align="center" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:#3d4a52;padding:36px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <div style="font-size:28px;font-weight:700;color:#ffffff;letter-spacing:2px;">BYKEERAH</div>
                    <div style="font-size:12px;color:#cad0d7;margin-top:4px;letter-spacing:1px;">ELEVATING YOUR FASHION STYLES</div>
                  </td>
                  <td style="text-align:right;">
                    <div style="font-size:22px;font-weight:700;color:#c4a882;letter-spacing:1px;">INVOICE</div>
                    <div style="font-size:13px;color:#cad0d7;margin-top:4px;">${order.invoiceNumber}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Order Meta -->
          <tr>
            <td style="padding:32px 40px 0;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="vertical-align:top;width:50%;">
                    <div style="font-size:11px;color:#8b96a0;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Bill To</div>
                    <div style="font-size:15px;font-weight:600;color:#3d4a52;">${order.customerName}</div>
                    <div style="font-size:13px;color:#6b7a82;margin-top:4px;">${order.customerEmail}</div>
                    <div style="font-size:13px;color:#6b7a82;">${order.customerPhone}</div>
                    <div style="font-size:13px;color:#6b7a82;margin-top:6px;">${addressLine}</div>
                  </td>
                  <td style="vertical-align:top;text-align:right;width:50%;">
                    <div style="font-size:11px;color:#8b96a0;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Invoice Details</div>
                    <div style="font-size:13px;color:#3d4a52;"><strong>Order:</strong> ${order.orderNumber}</div>
                    <div style="font-size:13px;color:#3d4a52;margin-top:4px;"><strong>Date:</strong> ${order.invoiceDate}</div>
                    <div style="font-size:13px;color:#3d4a52;margin-top:4px;"><strong>Status:</strong> <span style="color:#27ae60;font-weight:600;">PAID</span></div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Divider -->
          <tr><td style="padding:24px 40px 0;"><div style="border-top:1px solid #f0ede8;"></div></td></tr>

          <!-- Items Table -->
          <tr>
            <td style="padding:24px 40px 0;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <thead>
                  <tr style="background:#f4f6f7;">
                    <th style="padding:10px 16px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#8b96a0;font-weight:600;">Item</th>
                    <th style="padding:10px 16px;text-align:center;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#8b96a0;font-weight:600;">Variant</th>
                    <th style="padding:10px 16px;text-align:center;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#8b96a0;font-weight:600;">Qty</th>
                    <th style="padding:10px 16px;text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#8b96a0;font-weight:600;">Unit Price</th>
                    <th style="padding:10px 16px;text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#8b96a0;font-weight:600;">Total</th>
                  </tr>
                </thead>
                <tbody>${rows}</tbody>
              </table>
            </td>
          </tr>

          <!-- Totals -->
          <tr>
            <td style="padding:20px 40px 0;">
              <table width="280" align="right" cellpadding="0" cellspacing="0">
                ${order.shippingCost > 0 ? `
                <tr>
                  <td style="padding:6px 0;font-size:13px;color:#6b7a82;">Subtotal</td>
                  <td style="padding:6px 0;font-size:13px;color:#3d4a52;text-align:right;">₦${order.subtotal.toLocaleString()}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0;font-size:13px;color:#6b7a82;">Shipping</td>
                  <td style="padding:6px 0;font-size:13px;color:#3d4a52;text-align:right;">₦${order.shippingCost.toLocaleString()}</td>
                </tr>` : ''}
                ${order.discount > 0 ? `
                <tr>
                  <td style="padding:6px 0;font-size:13px;color:#27ae60;">Discount</td>
                  <td style="padding:6px 0;font-size:13px;color:#27ae60;text-align:right;">-₦${order.discount.toLocaleString()}</td>
                </tr>` : ''}
                <tr>
                  <td style="padding:14px 0 8px;border-top:2px solid #3d4a52;font-size:16px;font-weight:700;color:#3d4a52;">Total Paid</td>
                  <td style="padding:14px 0 8px;border-top:2px solid #3d4a52;font-size:16px;font-weight:700;color:#c4a882;text-align:right;">₦${order.total.toLocaleString()}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:40px;margin-top:32px;">
              <div style="background:#f4f6f7;border-radius:6px;padding:20px 24px;font-size:12px;color:#8b96a0;line-height:1.8;">
                <strong style="color:#3d4a52;">ByKeerah</strong> — Luxury Fashion & Couture<br/>
                Thank you for your purchase. A dedicated stylist will reach out to guide you through the next steps.<br/>
                For enquiries: <a href="mailto:${ADMIN_EMAIL}" style="color:#c4a882;">${ADMIN_EMAIL}</a>
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export async function sendInvoiceEmails(order: Parameters<typeof buildInvoiceHtml>[0]) {
  const html = buildInvoiceHtml(order)
  const subject = `Invoice ${order.invoiceNumber} — ByKeerah Order ${order.orderNumber}`

  await Promise.allSettled([
    sendEmail(order.customerEmail, subject, html),
    sendEmail(ADMIN_EMAIL, `[NEW ORDER] ${subject}`, html),
  ])
}
