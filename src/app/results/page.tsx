import { redirect } from "next/navigation"

export default async function ResultsRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>
}) {
  const { projectId } = await searchParams
  if (!projectId) redirect("/dashboard")
  redirect(`/dashboard/${projectId}`)
}
