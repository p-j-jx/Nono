export function DashboardBackground() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,oklch(0.73_0.12_153_/_0.16),transparent_34%),radial-gradient(circle_at_90%_8%,oklch(0.82_0.12_100_/_0.13),transparent_30%)] dark:bg-[radial-gradient(circle_at_15%_0%,oklch(0.55_0.13_153_/_0.12),transparent_34%),radial-gradient(circle_at_90%_8%,oklch(0.65_0.1_100_/_0.08),transparent_30%)]" />
      <div className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(oklch(0.25_0.03_258_/_0.045)_1px,transparent_1px),linear-gradient(90deg,oklch(0.25_0.03_258_/_0.045)_1px,transparent_1px)] [background-size:44px_44px] dark:opacity-[0.2]" />
    </div>
  )
}
