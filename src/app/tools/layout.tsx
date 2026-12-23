import { SessionProvider } from "next-auth/react"
import { auth } from "@/lib/auth"
import { Navbar } from "@/components/home/navbar"
import { Footer } from "@/components/home/footer"
import { PublicToolsBar } from "@/components/tools/public-tools-bar"

export default async function PublicToolsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let session = null
  try {
    session = await auth()
  } catch {
    // Allow public tools to render cleanly even without AUTH_SECRET in preview
  }

  const serializableSession = session
    ? {
        user: {
          id: session.user?.id,
          email: session.user?.email,
          name: session.user?.name,
        },
        expires: session.expires,
      }
    : null

  return (
    <SessionProvider session={serializableSession}>
      <div className="min-h-screen flex flex-col bg-background">
        <div className="print:hidden">
          <Navbar />
        </div>
        <PublicToolsBar />
        <main className="flex-1">{children}</main>
        <div className="print:hidden">
          <Footer />
        </div>
      </div>
    </SessionProvider>
  )
}
