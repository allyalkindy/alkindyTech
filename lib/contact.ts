// Shared by the contact form (instant feedback) and the API route (the check
// that actually counts, since anything from the browser can be faked).

export const CONTACT_SERVICES = {
  website: "A website",
  "web-app": "A web application",
  "mobile-app": "A mobile app",
  software: "Custom software",
  ai: "AI solutions",
  automation: "Automation services",
  "not-sure": "Not sure yet",
} as const

export type ContactService = keyof typeof CONTACT_SERVICES

export interface ContactInput {
  name: string
  email: string
  phone: string
  service: ContactService
  message: string
}

export type ContactErrors = Partial<Record<keyof ContactInput, string>>

export const LIMITS = { name: 80, email: 120, phone: 30, message: 3000, minMessage: 10 }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[+\d][\d\s().-]{5,}$/

export function validateContact(raw: unknown): { data?: ContactInput; errors?: ContactErrors } {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>
  const str = (key: string) => (typeof r[key] === "string" ? (r[key] as string).trim() : "")
  const data = {
    name: str("name"),
    email: str("email"),
    phone: str("phone"),
    service: str("service") as ContactService,
    message: str("message"),
  }
  const errors: ContactErrors = {}

  if (data.name.length < 2) errors.name = "Please tell us your name."
  else if (data.name.length > LIMITS.name) errors.name = `Keep your name under ${LIMITS.name} characters.`

  if (!EMAIL.test(data.email)) errors.email = "Enter an email address like name@example.com."
  else if (data.email.length > LIMITS.email) errors.email = "That email address is too long."

  if (data.phone && (!PHONE.test(data.phone) || data.phone.length > LIMITS.phone))
    errors.phone = "Use digits and an optional + country code, like +255 712 345 678."

  if (!(data.service in CONTACT_SERVICES)) errors.service = "Pick what you need, or choose “Not sure yet”."

  if (data.message.length < LIMITS.minMessage)
    errors.message = `Tell us a little more about the project (at least ${LIMITS.minMessage} characters).`
  else if (data.message.length > LIMITS.message)
    errors.message = `Please keep it under ${LIMITS.message} characters.`

  return Object.keys(errors).length ? { errors } : { data }
}
