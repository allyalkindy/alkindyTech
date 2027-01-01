import { AdminTabs } from "@/components/admin/tabs"
import { Logo } from "@/components/site/logo"
import { requireAdmin } from "@/lib/admin-auth"

export const dynamic = "force-dynamic"

const LogOut = ({ className }: { className: string }) => (
  <form method="post" action="/api/admin/logout" className={className}>
    <button className="min-h-11 px-2 font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-moss">Log out</button>
  </form>
)

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  return (
    <div className="relative z-10 min-h-svh bg-background lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <div className="px-4 pt-4 sm:px-8 sm:pt-6 lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:px-5 lg:py-8">
        <div className="mb-4 flex items-center justify-between lg:mb-10 lg:pl-3">
          <Logo className="[&>span:first-child]:text-primary" />
          <LogOut className="lg:hidden" />
        </div>
        <AdminTabs />
        <LogOut className="mt-auto hidden pl-3 lg:block" />
      </div>
      <main id="main" className="flex min-h-[calc(100svh-8rem)] flex-col lg:min-h-svh">{children}</main>
    </div>
  )
}
