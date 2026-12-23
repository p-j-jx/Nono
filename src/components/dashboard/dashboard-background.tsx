export function DashboardBackground() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden pointer-events-none print:hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.03] via-transparent to-background" />
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[820px] h-[420px] bg-gradient-to-br from-primary/10 via-teal-500/5 to-transparent rounded-full blur-3xl" />
      <div className="absolute inset-0 bg-grid-pattern opacity-25 [mask-image:radial-gradient(ellipse_75%_55%_at_50%_0%,#000_25%,transparent_100%)]" />
    </div>
  )
}
