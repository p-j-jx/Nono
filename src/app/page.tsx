import { Navbar } from "@/components/home/navbar"
import { Hero } from "@/components/home/hero"
import { OutputShowcase } from "@/components/home/output-showcase"
import { OperatorToolkit } from "@/components/home/operator-toolkit"
import { FAQ } from "@/components/home/faq"
import { Footer } from "@/components/home/footer"
import { auth } from "@/lib/auth"

export default async function Home() {
  let signedIn = false
  if (process.env.AUTH_SECRET) {
    try { signedIn = Boolean((await auth())?.user) } catch { /* Keep the public landing page available during auth outages. */ }
  }
  return (
    <>
      <Navbar signedIn={signedIn} />
      <main>
        <Hero signedIn={signedIn} />
        <OperatorToolkit />
        <OutputShowcase />
        <FAQ />
      </main>
      <Footer />
    </>
  )
}
