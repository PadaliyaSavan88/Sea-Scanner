/**
 * Nodemailer email helpers.
 * Requires SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM in .env.local
 * Falls back to a no-op (console.log) if env vars are missing — safe for local dev.
 */

import nodemailer from 'nodemailer';

function createTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    return null; // Email disabled — no SMTP config
  }
  return nodemailer.createTransport({
    host:   process.env.SMTP_HOST,
    port:   parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendMail(to, subject, html) {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[email] SMTP not configured — would send to ${to}: "${subject}"`);
    return;
  }
  await transporter.sendMail({
    from:    process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });
}

/**
 * Send an invitation email to a new agent.
 * @param {string} to Recipient email
 * @param {string} inviteUrl Full URL including ?token=...
 * @param {string} [agentName] Agent's name for personalisation
 */
export async function sendInviteEmail(to, inviteUrl, agentName = '') {
  const greeting = agentName ? `Hi ${agentName},` : 'Hello,';
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px">
      <h2 style="margin-bottom:8px">You're invited to Susea RFQ Portal</h2>
      <p style="color:#555">${greeting}</p>
      <p style="color:#555">
        You have been invited to submit freight rate bids on the Susea Ocean Freight platform.
        Click the button below to set your password and get started.
      </p>
      <a href="${inviteUrl}"
        style="display:inline-block;margin:16px 0;padding:12px 24px;background:#2563eb;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">
        Set Password & Join
      </a>
      <p style="color:#999;font-size:12px">This link expires in 72 hours. If you did not expect this invitation, you can ignore this email.</p>
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0">
      <p style="color:#bbb;font-size:11px">Susea Ocean Freight OS · Seakraft Logistics</p>
    </div>`;
  await sendMail(to, 'Invitation to Susea RFQ Portal', html);
}

/**
 * Notify an agent that a new RFQ has been created for them.
 * @param {string} to Recipient email
 * @param {object} rfq RFQ record
 * @param {string} portalUrl URL of the agent portal
 * @param {string} [agentName]
 */
export async function sendRFQNotification(to, rfq, portalUrl, agentName = '') {
  const greeting = agentName ? `Hi ${agentName},` : 'Hello,';
  const deadline = rfq.deadline
    ? new Date(rfq.deadline).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
    : 'TBD';
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px">
      <h2 style="margin-bottom:8px">New RFQ: ${rfq.title}</h2>
      <p style="color:#555">${greeting}</p>
      <p style="color:#555">A new Request for Quotation has been issued and you have been invited to bid.</p>
      <table style="border-collapse:collapse;width:100%;margin:16px 0">
        <tr><td style="padding:6px 12px;background:#f5f5f5;font-weight:600;border-radius:4px 0 0 4px">Route</td>
            <td style="padding:6px 12px">${rfq.originCode} → ${rfq.destinationCode}</td></tr>
        <tr><td style="padding:6px 12px;background:#f5f5f5;font-weight:600">Container</td>
            <td style="padding:6px 12px">${rfq.quantity}× ${rfq.containerType}</td></tr>
        <tr><td style="padding:6px 12px;background:#f5f5f5;font-weight:600">Incoterms</td>
            <td style="padding:6px 12px">${rfq.incoterms}</td></tr>
        <tr><td style="padding:6px 12px;background:#f5f5f5;font-weight:600">Deadline</td>
            <td style="padding:6px 12px">${deadline}</td></tr>
      </table>
      <a href="${portalUrl}"
        style="display:inline-block;margin:8px 0;padding:12px 24px;background:#2563eb;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">
        View RFQ &amp; Place Bid
      </a>
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0">
      <p style="color:#bbb;font-size:11px">Susea Ocean Freight OS · Seakraft Logistics</p>
    </div>`;
  await sendMail(to, `New RFQ: ${rfq.title}`, html);
}
