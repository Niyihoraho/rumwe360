import nodemailer, { Transporter } from "nodemailer";

// Format Rwandan Francs
function formatRWF(n: number) {
  return "RWF " + (n || 0).toLocaleString("en-US");
}

export type OrderEmailPayload = {
  id: string;
  createdAt: string;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    district: string;
    deliveryNote?: string;
  };
  items: {
    id: number;
    name: string;
    price: number;
    qty: number;
    image?: string;
  }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
};

// Singleton transporter
let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  if (!host || !user || !pass) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: false, // Prevents self-signed cert issues in dev
      },
    });
  }

  return transporter;
}

/**
 * HTML Template for Customer Order Confirmation
 */
function renderCustomerOrderEmail(order: OrderEmailPayload, appUrl: string): string {
  const customerName = `${order.customer.firstName} ${order.customer.lastName}`;
  const trackUrl = `${appUrl}/track-order?id=${encodeURIComponent(order.id)}`;

  const itemsHtml = order.items
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 12px 8px; font-size: 14px; color: #1e293b; font-weight: 600;">
          ${item.name}
        </td>
        <td style="padding: 12px 8px; font-size: 14px; color: #64748b; text-align: center;">
          ${item.qty}
        </td>
        <td style="padding: 12px 8px; font-size: 14px; color: #64748b; text-align: right;">
          ${formatRWF(item.price)}
        </td>
        <td style="padding: 12px 8px; font-size: 14px; color: #0f172a; font-weight: 700; text-align: right;">
          ${formatRWF(item.price * item.qty)}
        </td>
      </tr>
    `
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Order Confirmation - ${order.id}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 620px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #1a5c2a 0%, #0e3d1a 100%); padding: 36px 32px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">
                Rumwe<span style="color: #84cc16;">360</span>
              </h1>
              <p style="margin: 6px 0 0 0; color: #dcfce7; font-size: 13px; letter-spacing: 0.5px; text-transform: uppercase; font-weight: 600;">
                Rwanda's Fresh Grocery Express
              </p>
            </td>
          </tr>

          <!-- Confirmation Message -->
          <tr>
            <td style="padding: 32px 32px 20px 32px; text-align: center;">
              <div style="display: inline-block; width: 56px; height: 56px; line-height: 56px; background-color: #dcfce7; color: #16a34a; font-size: 28px; border-radius: 50%; margin-bottom: 16px;">
                ✓
              </div>
              <h2 style="margin: 0 0 8px 0; color: #0f172a; font-size: 22px; font-weight: 800;">
                Order Placed Successfully!
              </h2>
              <p style="margin: 0; color: #475569; font-size: 15px; line-height: 1.5;">
                Murakoze cyane <strong>${customerName}</strong>! We have received your grocery order and our Kigali fulfillment team is preparing it for prompt delivery.
              </p>
            </td>
          </tr>

          <!-- Order Summary Card -->
          <tr>
            <td style="padding: 0 32px 24px 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f1f5f9; border-radius: 12px; padding: 18px 20px;">
                <tr>
                  <td style="font-size: 13px; color: #64748b; font-weight: 600;">Order ID:</td>
                  <td style="font-size: 14px; color: #1a5c2a; font-weight: 800; text-align: right;">${order.id}</td>
                </tr>
                <tr>
                  <td style="font-size: 13px; color: #64748b; font-weight: 600; padding-top: 6px;">Date & Time:</td>
                  <td style="font-size: 13px; color: #1e293b; text-align: right; padding-top: 6px;">${order.createdAt}</td>
                </tr>
                <tr>
                  <td style="font-size: 13px; color: #64748b; font-weight: 600; padding-top: 6px;">Payment Method:</td>
                  <td style="font-size: 13px; color: #1e293b; font-weight: 700; text-align: right; padding-top: 6px; text-transform: uppercase;">${order.paymentMethod}</td>
                </tr>
                <tr>
                  <td style="font-size: 13px; color: #64748b; font-weight: 600; padding-top: 6px;">Payment Status:</td>
                  <td style="font-size: 13px; color: #16a34a; font-weight: 700; text-align: right; padding-top: 6px;">${order.paymentStatus}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Delivery Destination -->
          <tr>
            <td style="padding: 0 32px 24px 32px;">
              <h3 style="margin: 0 0 10px 0; font-size: 15px; color: #0f172a; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
                📍 Delivery Destination
              </h3>
              <div style="background-color: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 16px;">
                <p style="margin: 0 0 4px 0; font-size: 14px; font-weight: 700; color: #0f172a;">${customerName} (${order.customer.phone})</p>
                <p style="margin: 0; font-size: 13px; color: #475569; line-height: 1.5;">
                  ${order.customer.address}, ${order.customer.district}, Kigali
                </p>
                ${
                  order.customer.deliveryNote
                    ? `<p style="margin: 8px 0 0 0; font-size: 12px; color: #b45309; background: #fef3c7; padding: 6px 10px; border-radius: 6px;">
                        <strong>Note:</strong> ${order.customer.deliveryNote}
                      </p>`
                    : ""
                }
              </div>
            </td>
          </tr>

          <!-- Items Ordered Table -->
          <tr>
            <td style="padding: 0 32px 24px 32px;">
              <h3 style="margin: 0 0 12px 0; font-size: 15px; color: #0f172a; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
                🛒 Items Ordered
              </h3>
              <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
                <thead>
                  <tr style="background-color: #f8fafc; border-bottom: 1.5px solid #e2e8f0;">
                    <th style="padding: 10px 8px; font-size: 12px; color: #64748b; text-align: left; text-transform: uppercase;">Product</th>
                    <th style="padding: 10px 8px; font-size: 12px; color: #64748b; text-align: center; text-transform: uppercase;">Qty</th>
                    <th style="padding: 10px 8px; font-size: 12px; color: #64748b; text-align: right; text-transform: uppercase;">Unit Price</th>
                    <th style="padding: 10px 8px; font-size: 12px; color: #64748b; text-align: right; text-transform: uppercase;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
                <tfoot>
                  <tr style="border-top: 1.5px solid #e2e8f0;">
                    <td colspan="3" style="padding: 10px 8px; font-size: 13px; color: #64748b; text-align: right;">Subtotal:</td>
                    <td style="padding: 10px 8px; font-size: 13px; color: #1e293b; font-weight: 600; text-align: right;">${formatRWF(order.subtotal)}</td>
                  </tr>
                  <tr>
                    <td colspan="3" style="padding: 6px 8px; font-size: 13px; color: #64748b; text-align: right;">Kigali Express Delivery:</td>
                    <td style="padding: 6px 8px; font-size: 13px; color: #1e293b; font-weight: 600; text-align: right;">${formatRWF(order.deliveryFee)}</td>
                  </tr>
                  <tr style="background-color: #f0fdf4; border-top: 2px solid #bbf7d0;">
                    <td colspan="3" style="padding: 12px 8px; font-size: 15px; color: #1a5c2a; font-weight: 800; text-align: right;">Grand Total:</td>
                    <td style="padding: 12px 8px; font-size: 17px; color: #1a5c2a; font-weight: 800; text-align: right;">${formatRWF(order.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </td>
          </tr>

          <!-- Track Order CTA -->
          <tr>
            <td style="padding: 0 32px 36px 32px; text-align: center;">
              <a href="${trackUrl}" style="display: inline-block; background-color: #1a5c2a; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-size: 15px; font-weight: 800; letter-spacing: 0.3px; box-shadow: 0 4px 12px rgba(26,92,42,0.25);">
                Track Live Order Status →
              </a>
              <p style="margin: 12px 0 0 0; font-size: 12px; color: #94a3b8;">
                You can also track anytime at <code>${appUrl}/track-order</code> using your phone number or order ID.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #0f172a; color: #94a3b8; padding: 24px 32px; text-align: center; font-size: 12px; line-height: 1.6;">
              <p style="margin: 0 0 6px 0; color: #cbd5e1; font-weight: 700;">Rumwe360 Fresh Groceries Kigali</p>
              <p style="margin: 0 0 8px 0;">KN 4 Ave, Nyarugenge District, Kigali, Rwanda</p>
              <p style="margin: 0;">Need immediate help? Call/WhatsApp: <strong>+250 788 123 456</strong> | Email: support@rumwe360.rw</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

/**
 * HTML Template for Admin Order Alert
 */
function renderAdminOrderEmail(order: OrderEmailPayload, appUrl: string): string {
  const customerName = `${order.customer.firstName} ${order.customer.lastName}`;
  const adminOrderUrl = `${appUrl}/admin/orders`;

  const itemsHtml = order.items
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px 8px; font-size: 13px; color: #0f172a; font-weight: 700;">
          ${item.name}
        </td>
        <td style="padding: 10px 8px; font-size: 13px; color: #475569; text-align: center; font-weight: 600;">
          × ${item.qty}
        </td>
        <td style="padding: 10px 8px; font-size: 13px; color: #0f172a; font-weight: 700; text-align: right;">
          ${formatRWF(item.price * item.qty)}
        </td>
      </tr>
    `
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Admin Alert: New Order ${order.id}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f1f5f9; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 620px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.08); border: 2px solid #e2e8f0;">
          
          <!-- Urgent Admin Header -->
          <tr>
            <td style="background-color: #0f172a; padding: 24px 32px; border-bottom: 4px solid #16a34a;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <span style="display: inline-block; background-color: #16a34a; color: white; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px;">
                      ⚡ New Customer Order
                    </span>
                    <h1 style="margin: 10px 0 0 0; color: #ffffff; font-size: 22px; font-weight: 800;">
                      ${order.id}
                    </h1>
                  </td>
                  <td style="text-align: right; vertical-align: top;">
                    <div style="font-size: 18px; font-weight: 800; color: #84cc16;">
                      ${formatRWF(order.total)}
                    </div>
                    <div style="font-size: 12px; color: #94a3b8; margin-top: 2px;">
                      ${order.paymentStatus}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Customer & Contact Quick Info -->
          <tr>
            <td style="padding: 24px 32px 16px 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 18px;">
                <tr>
                  <td colspan="2" style="font-size: 14px; font-weight: 800; color: #0f172a; padding-bottom: 10px;">
                    👤 Customer Contact & Address
                  </td>
                </tr>
                <tr>
                  <td style="font-size: 13px; color: #64748b; width: 120px; padding: 4px 0;">Customer:</td>
                  <td style="font-size: 14px; color: #0f172a; font-weight: 700; padding: 4px 0;">${customerName}</td>
                </tr>
                <tr>
                  <td style="font-size: 13px; color: #64748b; padding: 4px 0;">Phone:</td>
                  <td style="font-size: 14px; color: #1a5c2a; font-weight: 800; padding: 4px 0;">
                    <a href="tel:${order.customer.phone}" style="color: #1a5c2a; text-decoration: none;">📞 ${order.customer.phone}</a>
                  </td>
                </tr>
                <tr>
                  <td style="font-size: 13px; color: #64748b; padding: 4px 0;">Email:</td>
                  <td style="font-size: 13px; color: #0f172a; padding: 4px 0;">
                    <a href="mailto:${order.customer.email}" style="color: #2563eb; text-decoration: none;">${order.customer.email}</a>
                  </td>
                </tr>
                <tr>
                  <td style="font-size: 13px; color: #64748b; padding: 4px 0;">Location:</td>
                  <td style="font-size: 13px; color: #0f172a; font-weight: 600; padding: 4px 0;">
                    ${order.customer.address}, ${order.customer.district}, Kigali
                  </td>
                </tr>
                <tr>
                  <td style="font-size: 13px; color: #64748b; padding: 4px 0;">Payment:</td>
                  <td style="font-size: 13px; color: #dc2626; font-weight: 800; text-transform: uppercase; padding: 4px 0;">
                    ${order.paymentMethod} (${order.paymentStatus})
                  </td>
                </tr>
                <tr>
                  <td colspan="2" style="padding-top: 10px;">
                    <div style="background-color: #fef2f2; border: 1.5px solid #fecaca; border-radius: 8px; padding: 12px; margin-top: 4px;">
                      <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 800; color: #dc2626;">
                        🔴 MomoPay Verification Instructions
                      </p>
                      <p style="margin: 0; font-size: 13px; color: #1e293b; line-height: 1.45;">
                        Merchant Code: <strong>00000 (Inzovu Supermarket)</strong> • USSD: <code>*182*8*1*00000#</code><br/>
                        Payer Phone: <strong>${order.customer.phone}</strong> • Total Due: <strong style="color: #dc2626;">${formatRWF(order.total)}</strong>
                      </p>
                    </div>
                  </td>
                </tr>
                ${
                  order.customer.deliveryNote
                    ? `<tr>
                        <td style="font-size: 13px; color: #b45309; font-weight: 700; padding: 8px 0 4px 0;">Order Note:</td>
                        <td style="font-size: 13px; color: #b45309; padding: 8px 0 4px 0;"><strong>${order.customer.deliveryNote}</strong></td>
                      </tr>`
                    : ""
                }
              </table>
            </td>
          </tr>

          <!-- Items to Pick -->
          <tr>
            <td style="padding: 0 32px 24px 32px;">
              <h3 style="margin: 0 0 10px 0; font-size: 14px; color: #0f172a; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
                📦 Items to Fulfill (${order.items.reduce((s, i) => s + i.qty, 0)} total units)
              </h3>
              <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
                <thead>
                  <tr style="background-color: #f8fafc; border-bottom: 1.5px solid #e2e8f0;">
                    <th style="padding: 8px; font-size: 11px; color: #64748b; text-align: left; text-transform: uppercase;">Item</th>
                    <th style="padding: 8px; font-size: 11px; color: #64748b; text-align: center; text-transform: uppercase;">Qty</th>
                    <th style="padding: 8px; font-size: 11px; color: #64748b; text-align: right; text-transform: uppercase;">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
                <tfoot>
                  <tr style="background-color: #f8fafc; border-top: 1.5px solid #e2e8f0;">
                    <td colspan="2" style="padding: 10px 8px; font-size: 13px; font-weight: 800; color: #0f172a; text-align: right;">Total Amount:</td>
                    <td style="padding: 10px 8px; font-size: 15px; font-weight: 800; color: #1a5c2a; text-align: right;">${formatRWF(order.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </td>
          </tr>

          <!-- Action Buttons -->
          <tr>
            <td style="padding: 0 32px 32px 32px; text-align: center;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${adminOrderUrl}" style="display: inline-block; background-color: #0f172a; color: #ffffff; text-decoration: none; padding: 13px 26px; border-radius: 8px; font-size: 14px; font-weight: 700; margin-right: 8px;">
                      Open Admin Orders Dashboard →
                    </a>
                    <a href="tel:${order.customer.phone}" style="display: inline-block; background-color: #16a34a; color: #ffffff; text-decoration: none; padding: 13px 22px; border-radius: 8px; font-size: 14px; font-weight: 700;">
                      Call Customer
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 32px; text-align: center; font-size: 12px; color: #64748b;">
              Rumwe360 Automated Dispatch System • Kigali Operations
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

/**
 * Dispatch both Customer Confirmation and Admin Notification Emails
 */
export async function sendOrderEmails(order: OrderEmailPayload): Promise<{
  customerSent: boolean;
  adminSent: boolean;
  error?: string;
}> {
  const mailer = getTransporter();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const rawFrom = (process.env.SMTP_FROM || "").replace(/\\"/g, '"').replace(/\\\\/g, "").trim();
  const fromAddress = rawFrom || `Rumwe360 Kigali <${process.env.SMTP_USER || "rumwe360@gmail.com"}>`;
  const primaryAdminEmail = (process.env.ADMIN_EMAIL || process.env.SMTP_USER || "rumwe360@gmail.com").trim().toLowerCase();

  const adminRecipients: string[] = [];
  if (primaryAdminEmail && primaryAdminEmail.includes("@")) {
    adminRecipients.push(primaryAdminEmail);
  }

  // Automatically fetch all admins registered in the database
  try {
    const { prisma, isDatabaseConnected } = await import("./prisma");
    const connected = await isDatabaseConnected();
    if (connected) {
      const dbAdmins = await prisma.adminUser.findMany({ select: { email: true } });
      for (const a of dbAdmins) {
        const normalized = a.email?.trim().toLowerCase();
        if (normalized && normalized.includes("@") && !adminRecipients.includes(normalized)) {
          adminRecipients.push(normalized);
        }
      }
    }
  } catch (dbErr: any) {
    console.error("[Mail] Failed to load AdminUser emails from DB:", dbErr?.message);
  }

  if (!mailer) {
    console.warn(
      `[Mail] SMTP credentials not set in .env (SMTP_USER/SMTP_PASS). Order ${order.id} simulated.`
    );
    console.log(`[Mail Simulation] Would send customer confirmation to: ${order.customer.email}`);
    console.log(`[Mail Simulation] Would send admin notification to: ${adminRecipients.join(", ")}`);
    return {
      customerSent: false,
      adminSent: false,
      error: "SMTP not configured. Set SMTP_USER and SMTP_PASS in .env to enable live delivery.",
    };
  }

  const results = { customerSent: false, adminSent: false };

  // 1. Send Customer Email
  if (order.customer.email && order.customer.email.includes("@")) {
    try {
      await mailer.sendMail({
        from: fromAddress,
        to: order.customer.email,
        subject: `Your Rumwe360 Kigali Order Confirmation (${order.id})`,
        html: renderCustomerOrderEmail(order, appUrl),
      });
      results.customerSent = true;
      console.log(`[Mail] Customer confirmation sent successfully to ${order.customer.email}`);
    } catch (err: any) {
      console.error(`[Mail Error] Failed to send customer confirmation to ${order.customer.email}:`, err.message);
    }
  }

  // 2. Send Admin Notification Email to all administrators
  for (const adminTo of adminRecipients) {
    try {
      await mailer.sendMail({
        from: fromAddress,
        to: adminTo,
        subject: `🚨 New Kigali Order [${order.id}] - ${formatRWF(order.total)} (${order.customer.firstName} ${order.customer.lastName})`,
        html: renderAdminOrderEmail(order, appUrl),
      });
      results.adminSent = true;
      console.log(`[Mail] Admin order notification sent successfully to ${adminTo}`);
    } catch (err: any) {
      console.error(`[Mail Error] Failed to send admin notification to ${adminTo}:`, err.message);
    }
  }

  return results;
}

/**
 * HTML Template for Admin Password Reset Email
 */
function renderPasswordResetEmail(code: string, resetUrl: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Admin Password Reset - Rumwe360</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 560px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #1a5c2a 0%, #0e3d1a 100%); padding: 32px 24px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">
                Rumwe<span style="color: #84cc16;">360</span>
              </h1>
              <p style="margin: 4px 0 0 0; color: #dcfce7; font-size: 12px; letter-spacing: 0.5px; text-transform: uppercase; font-weight: 600;">
                Admin Portal Security
              </p>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 32px 28px;">
              <h2 style="margin: 0 0 12px 0; color: #0f172a; font-size: 20px; font-weight: 800;">
                Password Reset Request
              </h2>
              <p style="margin: 0 0 20px 0; color: #475569; font-size: 14px; line-height: 1.6;">
                You recently requested to reset your password for the <strong>Rumwe360 Kigali Admin Dashboard</strong>. Use the 6-digit confirmation code below or click the direct reset link.
              </p>

              <!-- 6-digit Code Box -->
              <div style="background: #f0fdf4; border: 2px dashed #86efac; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
                <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 700; color: #166534; text-transform: uppercase; letter-spacing: 0.05em;">
                  Your Confirmation Code:
                </p>
                <div style="font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #15803d; font-family: 'Courier New', monospace;">
                  ${code}
                </div>
                <p style="margin: 6px 0 0 0; font-size: 11px; color: #65a30d;">
                  Valid for the next 15 minutes
                </p>
              </div>

              <!-- Direct Link Button -->
              <div style="text-align: center; margin-bottom: 24px;">
                <a href="${resetUrl}" style="display: inline-block; background: #1a5c2a; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-size: 14px; font-weight: 700; box-shadow: 0 4px 12px rgba(26,92,42,0.25);">
                  Reset Password Directly →
                </a>
              </div>

              <p style="margin: 0 0 8px 0; color: #64748b; font-size: 12px; line-height: 1.5;">
                Or copy and paste this link into your browser:
              </p>
              <p style="margin: 0 0 24px 0; word-break: break-all; font-size: 11px; color: #1a5c2a; background: #f8fafc; padding: 8px 12px; border-radius: 6px; border: 1px solid #e2e8f0; font-family: monospace;">
                ${resetUrl}
              </p>

              <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 20px 0;"/>

              <p style="margin: 0; color: #94a3b8; font-size: 12px; line-height: 1.5;">
                If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 18px 24px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © ${new Date().getFullYear()} Rumwe360 Fresh Market • Kigali, Rwanda
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

/**
 * Sends Password Reset Email with 6-digit code and direct link
 */
export async function sendPasswordResetEmail(
  email: string,
  code: string,
  resetUrl: string
): Promise<{ success: boolean; simulated?: boolean; error?: string }> {
  const mailer = getTransporter();
  const fromAddress = process.env.SMTP_FROM || `"Rumwe360 Kigali" <${process.env.SMTP_USER || "orders@rumwe360.rw"}>`;

  console.log(`\n========================================`);
  console.log(`🔑 [ADMIN PASSWORD RESET]`);
  console.log(`To: ${email}`);
  console.log(`Code: ${code}`);
  console.log(`Reset Link: ${resetUrl}`);
  console.log(`========================================\n`);

  if (!mailer) {
    console.warn(`[Mail] SMTP not configured in .env. Verification code logged to terminal console for testing.`);
    return { success: true, simulated: true };
  }

  try {
    await mailer.sendMail({
      from: fromAddress,
      to: email,
      subject: `🔐 Rumwe360 Admin Password Reset Code: ${code}`,
      html: renderPasswordResetEmail(code, resetUrl),
    });
    console.log(`[Mail] Password reset email sent to ${email}`);
    return { success: true };
  } catch (err: any) {
    console.error(`[Mail Error] Failed to send reset email:`, err.message);
    return { success: true, simulated: true, error: err.message };
  }
}

