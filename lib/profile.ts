// The rules for names and usernames, the same in the form and on the server.

export const PERSON_MAX = 50
export const USERNAME_MAX = 20
const USERNAME = /^[a-z0-9](?:[a-z0-9]|[._](?=[a-z0-9])){2,19}$/
const reserved = new Set(["admin", "administrator", "support", "help", "root", "codeme", "kindytech", "system"])

export const cleanName = (v: unknown) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, "").trim().replace(/\s+/g, " ").slice(0, PERSON_MAX) : "")
export const cleanUsername = (v: unknown) => (typeof v === "string" ? v.trim().replace(/^@/, "").toLowerCase() : "")

export function usernameProblem(username: string) {
  if (!USERNAME.test(username)) return "Use 3 to 20 letters or numbers. Dots and underscores can go between them."
  if (reserved.has(username)) return "That username isn't available. Try another one."
  return ""
}
