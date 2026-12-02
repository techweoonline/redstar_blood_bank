import { Suspense } from 'react'
import { DonorCardSkeleton } from '@/components/donors/DonorCardSkeleton'
import { DonorsPage } from '@/views/DonorsPage'
import { prefetchDonorsData } from '@/server/prefetch'

export const dynamic = 'force-dynamic'

function DonorsFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6 h-20 animate-pulse rounded-2xl bg-slate-200/80" />
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <DonorCardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const initial = await prefetchDonorsData(params)

  return (
    <Suspense fallback={<DonorsFallback />}>
      <DonorsPage
        initialFilters={initial?.filters}
        initialPage={initial?.page}
      />
    </Suspense>
  )
}
