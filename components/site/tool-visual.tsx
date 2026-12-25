import QRCode from "qrcode"
import { qrPath } from "@/lib/qr-path"
import { ToolScene } from "./scenes"

// A working code: scanning the picture opens our site.
export const siteQr = qrPath(QRCode, "https://www.kindytech.tech")

export const ToolVisual = ({ slug }: { slug: string }) => <ToolScene slug={slug} qr={siteQr.path} qrSize={siteQr.size} />
