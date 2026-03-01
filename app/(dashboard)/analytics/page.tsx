import { auth } from '@/lib/auth'
import { AnalyticsDashboard } from '@/components/analytics/analytics-dashboard'

export default async function AnalyticsPage() {
  const session = await auth()
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Track your team&apos;s support performance</p>
      </div>
      <AnalyticsDashboard />
    </div>
  )
}
