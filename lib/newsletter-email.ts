import { SITE_URL } from "@/lib/seo"
import type { Post } from "@/lib/blog"

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

// Same look as the contact emails: dark brand header, light body.
export const shell = (label: string, inner: string, footer: string, lang = "sw") => `<!doctype html><html lang="${lang}"><body style="margin:0;padding:24px 12px;background:#eceef5">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border-radius:20px;overflow:hidden;background:#ffffff">
<tr><td style="background:#0a0b10;padding:28px 32px">
  <div style="font-size:30px;line-height:1"><span style="font:italic 32px Georgia,serif;color:#7b82ff">kindy</span><span style="font:bold 30px Arial,sans-serif;color:#ffffff">Tech</span></div>
  <div style="margin-top:18px;font:600 12px Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#C6F432">${label}</div>
</td></tr>
<tr><td style="height:4px;background:#C6F432;font-size:0;line-height:0">&nbsp;</td></tr>
${inner}
<tr><td style="padding:18px 32px;background:#f5f6fa;font:12px/1.6 Arial,sans-serif;color:#8a8fa3">${footer}</td></tr>
</table></td></tr></table></body></html>`

const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;padding:14px 26px;border-radius:999px;background:#C6F432;color:#0a0b10;font:600 15px Arial,sans-serif;text-decoration:none">${label}</a>`

export function buildConfirmEmail(link: string) {
  const html = shell(
    "Thibitisha usajili",
    `<tr><td style="padding:32px">
  <div style="font:italic 28px Georgia,serif;color:#0a0b10">Karibu kwenye jarida letu.</div>
  <p style="margin:16px 0 24px;font:16px/1.6 Arial,sans-serif;color:#1d2030">Bonyeza kitufe hapa chini kuthibitisha barua pepe yako. Kisha utapata makala mpya moja kila wiki, kuhusu tovuti, teknolojia na biashara Tanzania.</p>
  ${button(link, "Thibitisha usajili")}
  <p style="margin:24px 0 0;font:14px/1.6 Arial,sans-serif;color:#6b7080">Kama hukujiunga, puuza barua pepe hii. Hutaongezwa kwenye orodha.</p>
</td></tr>`,
    "kindyTech · Dar es Salaam, Tanzania · kindytech.tech",
  )
  const text = `Karibu kwenye jarida la kindyTech.\n\nThibitisha usajili wako hapa:\n${link}\n\nKama hukujiunga, puuza barua pepe hii. Hutaongezwa kwenye orodha.`
  return { html, text }
}

export function buildPostEmail(post: Post, unsubscribeUrl: string) {
  const url = `${SITE_URL}/blog/${post.slug}`
  const html = shell(
    "Makala mpya",
    `${post.cover ? `<tr><td><a href="${esc(url)}"><img src="${esc(post.cover.url)}?w=1200&auto=format" width="600" alt="${esc(post.cover.alt)}" style="display:block;width:100%;height:auto;border:0"></a></td></tr>` : ""}
<tr><td style="padding:32px">
  <div style="font:italic 30px/1.2 Georgia,serif;color:#0a0b10">${esc(post.title)}</div>
  <p style="margin:16px 0 26px;font:16px/1.7 Arial,sans-serif;color:#1d2030">${esc(post.excerpt)}</p>
  ${button(url, "Soma makala")}
</td></tr>`,
    `Umepokea barua pepe hii kwa sababu ulijiunga na jarida la kindyTech.<br><a href="${esc(unsubscribeUrl)}" style="color:#6b7080">Jiondoe</a> · <a href="${SITE_URL}" style="color:#6b7080">kindytech.tech</a>`,
  )
  const text = `${post.title}\n\n${post.excerpt}\n\nSoma makala: ${url}\n\nJiondoe: ${unsubscribeUrl}`
  return { html, text }
}
