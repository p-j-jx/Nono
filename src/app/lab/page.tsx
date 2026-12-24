import { Navbar } from "@/components/home/navbar"
import { Toolkit } from "@/components/lab/toolkit"
import { auth } from "@/lib/auth"

export const metadata = { title: "经营工具箱", alternates: { canonical: "/lab" } }

export default async function Lab({ searchParams }: { searchParams: Promise<{ tool?: string }> }) {
  const { tool } = await searchParams
  let signedIn = false
  if (process.env.AUTH_SECRET) {
    try { signedIn = Boolean((await auth())?.user) } catch { /* Keep guest tools available during auth outages. */ }
  }
  return (
    <>
      <Navbar signedIn={signedIn}/>
      <main className="pt-16"><Toolkit tool={tool} /></main>
    </>
  )
}
