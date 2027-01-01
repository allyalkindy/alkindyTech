import { shell } from "@/lib/newsletter-email"

export function buildCodeEmail(code: string) {
  const html = shell(
    "codeMe",
    `<tr><td style="padding:32px">
  <div style="font:italic 28px Georgia,serif;color:#0a0b10">Choose a new password.</div>
  <p style="margin:16px 0 8px;font:16px/1.6 Arial,sans-serif;color:#1d2030">Type this code in the app. It works for 15 minutes.</p>
  <div style="margin:18px 0;font:bold 40px/1.2 Arial,sans-serif;letter-spacing:8px;color:#0a0b10">${code}</div>
  <p style="margin:16px 0 0;font:14px/1.6 Arial,sans-serif;color:#6b7080">If you didn't ask for this, ignore this email. Your password stays the same. Never share this code.</p>
</td></tr>`,
    "kindyTech · Dar es Salaam, Tanzania · kindytech.tech",
    "en",
  )
  return { html, text: `Your codeMe code is ${code}.\n\nType it in the app to choose a new password. It works for 15 minutes.\n\nIf you didn't ask for this, ignore this email. Never share this code.` }
}
