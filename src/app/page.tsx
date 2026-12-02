import { HomePage } from '@/views/HomePage'
import { prefetchHomeData } from '@/server/prefetch'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const initial = await prefetchHomeData()

  return (
    <HomePage
      initialStats={initial?.stats}
      initialBloodGroupStats={initial?.bloodGroupStats}
    />
  )
}
