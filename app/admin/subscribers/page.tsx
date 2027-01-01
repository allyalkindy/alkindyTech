import { permanentRedirect } from "next/navigation"

// The old address of the subscriber list.
export default function OldSubscribersPage(): never {
  permanentRedirect("/admin/newsletter")
}
