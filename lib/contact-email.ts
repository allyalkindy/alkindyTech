import type { ContactInput } from "./contact"

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

// Email clients ignore most CSS, so this is inline styles on tables, with a
// dark brand header over a light body (which survives dark-mode inversion).
export function buildContactEmail(data: ContactInput, service: string) {
  const phoneDigits = data.phone.replace(/\D/g, "")
  const rows: [string, string][] = [
    ["Name", data.name],
    ["Email", data.email],
    ["WhatsApp / phone", data.phone || "Not given"],
    ["Needs", service],
  ]
  const button = (href: string, label: string, primary: boolean) =>
    `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 22px;border-radius:999px;font:600 14px Arial,sans-serif;text-decoration:none;${
      primary ? "background:#C6F432;color:#0a0b10" : "background:#ffffff;color:#0a0b10;border:1px solid #c9ccd8"
    }">${label}</a>`

  const html = `<!doctype html><html><body style="margin:0;padding:24px 12px;background:#eceef5">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border-radius:20px;overflow:hidden;background:#ffffff">
<tr><td style="background:#0a0b10;padding:28px 32px">
  <div style="font-size:30px;line-height:1"><span style="font:italic 32px Georgia,serif;color:#7b82ff">kindy</span><span style="font:bold 30px Arial,sans-serif;color:#ffffff">Tech</span></div>
  <div style="margin-top:18px;font:600 12px Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#C6F432">New project enquiry</div>
</td></tr>
<tr><td style="height:4px;background:#C6F432;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:32px">
  <div style="font:italic 28px Georgia,serif;color:#0a0b10">${escapeHtml(data.name)} wants to talk.</div>
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:22px;width:100%">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #e6e8f0;font:13px Arial,sans-serif;color:#6b7080;width:140px">${k}</td><td style="padding:10px 0;border-bottom:1px solid #e6e8f0;font:600 15px Arial,sans-serif;color:#0a0b10">${escapeHtml(v)}</td></tr>`,
    )
    .join("")}</table>
  <div style="margin-top:26px;padding:18px 20px;border-left:4px solid #C6F432;background:#f5f6fa;border-radius:0 12px 12px 0;font:16px/1.6 Arial,sans-serif;color:#1d2030;white-space:pre-wrap">${escapeHtml(data.message)}</div>
  <div style="margin-top:28px">
    ${button(`mailto:${data.email}`, "Reply by email", true)}${phoneDigits.length >= 6 ? button(`https://wa.me/${phoneDigits}`, "Open WhatsApp", false) : ""}
  </div>
</td></tr>
<tr><td style="padding:18px 32px;background:#f5f6fa;font:12px Arial,sans-serif;color:#8a8fa3">Sent from the contact form on kindytech.tech. You can also just reply to this email.</td></tr>
</table></td></tr></table></body></html>`

  const text = `New project enquiry\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${data.message}`
  return { html, text }
}

// The copy the visitor gets, so they know their message went through.
export function buildConfirmationEmail(data: ContactInput, service: string) {
  const first = data.name.split(" ")[0]
  const html = `<!doctype html><html><body style="margin:0;padding:24px 12px;background:#eceef5">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border-radius:20px;overflow:hidden;background:#ffffff">
<tr><td style="background:#0a0b10;padding:28px 32px">
  <div style="font-size:30px;line-height:1"><span style="font:italic 32px Georgia,serif;color:#7b82ff">kindy</span><span style="font:bold 30px Arial,sans-serif;color:#ffffff">Tech</span></div>
  <div style="margin-top:18px;font:600 12px Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#C6F432">Message received</div>
</td></tr>
<tr><td style="height:4px;background:#C6F432;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:32px">
  <div style="font:italic 28px Georgia,serif;color:#0a0b10">Thank you, ${escapeHtml(first)}.</div>
  <p style="margin:16px 0 0;font:16px/1.6 Arial,sans-serif;color:#1d2030">We received your message and will reply to this email address. Here is a copy of what you sent us.</p>
  <div style="margin-top:22px;font:13px Arial,sans-serif;color:#6b7080">You are interested in</div>
  <div style="margin-top:4px;font:600 15px Arial,sans-serif;color:#0a0b10">${escapeHtml(service)}</div>
  <div style="margin-top:20px;padding:18px 20px;border-left:4px solid #C6F432;background:#f5f6fa;border-radius:0 12px 12px 0;font:16px/1.6 Arial,sans-serif;color:#1d2030;white-space:pre-wrap">${escapeHtml(data.message)}</div>
  <p style="margin:24px 0 0;font:14px/1.6 Arial,sans-serif;color:#6b7080">Anything to add? Just reply to this email.</p>
</td></tr>
<tr><td style="padding:18px 32px;background:#f5f6fa;font:12px Arial,sans-serif;color:#8a8fa3">kindyTech · Dar es Salaam, Tanzania · kindytech.tech<br>If you did not send this message, you can ignore this email.</td></tr>
</table></td></tr></table></body></html>`
  const text = `Thank you, ${first}.\n\nWe received your message and will reply to this email address. Here is a copy of what you sent us.\n\nYou are interested in: ${service}\n\n${data.message}\n\nAnything to add? Just reply to this email.\n\nkindyTech · Dar es Salaam, Tanzania · kindytech.tech\nIf you did not send this message, you can ignore this email.`
  return { html, text }
}
