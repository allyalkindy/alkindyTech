import type QRCode from "qrcode"

/** Draws a QR code as one SVG path, one unit per square. */
export function qrPath(qr: Pick<typeof QRCode, "create">, text: string) {
  const { modules } = qr.create(text, { errorCorrectionLevel: "M" })
  let path = ""
  for (let y = 0; y < modules.size; y++) for (let x = 0; x < modules.size; x++) if (modules.get(y, x)) path += `M${x} ${y}h1v1h-1z`
  return { path, size: modules.size }
}
