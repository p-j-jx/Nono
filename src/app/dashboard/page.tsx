import { preparedTypes } from "@/lib/portfolio"
import { auth } from "@/lib/auth"
import { prisma } from "@/db/prisma"
import { DashboardBackground } from "@/components/dashboard/dashboard-background"
import { OnboardingBanner } from "@/components/dashboard/onboarding-banner"
import { UsageBar } from "@/components/dashboard/usage-bar"
import { MONTHLY_QUOTA } from "@/lib/quota"
import { isAdminEmail } from "@/lib/admin"
import { WelcomeHeader } from "@/components/dashboard/welcome-header"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { ProjectList } from "@/components/dashboard/project-list"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Start of current month for usage quota tracking (resets monthly)
  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)

  const isAdmin = isAdminEmail(session.user.email)

  // Fetch user's bonusQuota for non-admin users
  let userBonus = 0
  if (!isAdmin) {
    try {
      const u = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { bonusQuota: true },
      })
      userBonus = u?.bonusQuota ?? 0
    } catch {
      // bonusQuota column may not exist yet
    }
  }

  const effectiveQuota = isAdmin ? Infinity : MONTHLY_QUOTA + userBonus

  const [projects, todayRecords, monthGenerations, monthAnalyses, projectCount, totalGenerations, types] = await Promise.all([
    prisma.productProject.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
      take: 6,
      select: {
        id: true, productName: true, platform: true, language: true,
        features: true, sellingPoints: true, specifications: true,
        targetCountry: true, targetAudience: true, useScenario: true, keywords: true,

        _count: { select: { records: true } },
      },
    }),
    prisma.generationRecord.count({
      where: {
        project: { userId: session.user.id },
        createdAt: { gte: today },
      },
    }),
    // Generations counted toward this month's quota
    prisma.generationRecord.count({
      where: {
        project: { userId: session.user.id },
        createdAt: { gte: monthStart },
      },
    }),
    // Analyses also count toward quota (competitor / quality / tax)
    prisma.analysisRecord.count({
      where: {
        userId: session.user.id,
        createdAt: { gte: monthStart },
      },
    }).catch(() => 0), // AnalysisRecord table may not exist on fresh DB
    prisma.productProject.count({ where: { userId: session.user.id } }),
    prisma.generationRecord.count({ where: { project: { userId: session.user.id } } }),
    preparedTypes(session.user.id),
  ])

  return (
    <>
      <DashboardBackground />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
        <WelcomeHeader userName={session.user.name || "用户"} projectCount={projectCount}
          todayRecords={todayRecords} totalGenerations={totalGenerations} />
        <QuickActions />
        {projectCount > 0 ? <ProjectList projects={projects.map(p=>({...p,records:types.get(p.id)??[]}))} /> : <OnboardingBanner hasProjects={false} />}
        {!isAdmin && <UsageBar used={monthGenerations + monthAnalyses} quota={effectiveQuota}
          breakdown={{ generations: monthGenerations, analyses: monthAnalyses }} />}
      </div>
    </>
  )
}
