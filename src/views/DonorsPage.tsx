'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { DonorCard } from '@/components/donors/DonorCard'
import { DonorCardSkeleton } from '@/components/donors/DonorCardSkeleton'
import { DonorDetailsModal } from '@/components/donors/DonorDetailsModal'
import { DonorSearchFilters } from '@/components/donors/DonorSearchFilters'
import { EmptyDonorsState } from '@/components/donors/EmptyDonorsState'
import { Button } from '@/components/ui/button'
import { useDonorSearch } from '@/hooks/useDonorSearch'
import { isValidBloodGroup } from '@/lib/api'
import type { Donor, DonorFilters, PaginatedDonors } from '@/types/donor'

function urlSyncKey(blood: string | null, availability: string | null) {
  return `${blood ?? ''}|${availability ?? ''}`
}

interface DonorsPageProps {
  initialFilters?: DonorFilters
  initialPage?: PaginatedDonors | null
}

export function DonorsPage({
  initialFilters,
  initialPage = null,
}: DonorsPageProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const bloodParam = searchParams?.get('bloodGroup') ?? null
  const availabilityParam = searchParams?.get('availability') ?? null

  const {
    filters,
    visibleResults,
    hasMore,
    isSearching,
    search,
    clearFilters,
    loadMore,
    isLoadingMore,
    patchAndSearch,
    error,
    total,
  } = useDonorSearch(initialFilters, initialPage)

  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const skipUrlSync = useRef(true)
  const lastSyncedUrl = useRef(urlSyncKey(bloodParam, availabilityParam))

  useEffect(() => {
    const key = urlSyncKey(bloodParam, availabilityParam)

    if (skipUrlSync.current) {
      skipUrlSync.current = false
      lastSyncedUrl.current = key
      return
    }

    if (lastSyncedUrl.current === key) return
    lastSyncedUrl.current = key

    const patch: Partial<DonorFilters> = {
      bloodGroup:
        bloodParam && isValidBloodGroup(bloodParam) ? bloodParam : 'all',
    }
    if (availabilityParam === 'available' || availabilityParam === 'all') {
      patch.availability = availabilityParam
    }

    patchAndSearch(patch)
  }, [bloodParam, availabilityParam, patchAndSearch])

  function replaceDonorQuery(next: {
    bloodGroup?: DonorFilters['bloodGroup']
    clearAvailability?: boolean
  }) {
    const params = new URLSearchParams(searchParams?.toString() ?? '')

    if (next.bloodGroup !== undefined) {
      if (next.bloodGroup === 'all') {
        params.delete('bloodGroup')
      } else {
        params.set('bloodGroup', next.bloodGroup)
      }
    }

    if (next.clearAvailability) {
      params.delete('availability')
    }

    const nextBlood = params.get('bloodGroup')
    const nextAvailability = params.get('availability')
    lastSyncedUrl.current = urlSyncKey(nextBlood, nextAvailability)

    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  function selectBloodGroup(bloodGroup: DonorFilters['bloodGroup']) {
    patchAndSearch({ bloodGroup })
    replaceDonorQuery({ bloodGroup })
  }

  function handleClearFilters() {
    clearFilters()
    replaceDonorQuery({ bloodGroup: 'all', clearAvailability: true })
  }

  function openDetails(donor: Donor) {
    setSelectedDonor(donor)
    setDetailsOpen(true)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">
          Directory
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Find Blood Donors
        </h1>
        <p className="mt-2 text-sm text-ink-muted sm:text-base">
          Filter by blood group across North Kottachery. Call or WhatsApp donors
          directly.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <DonorSearchFilters
            filters={filters}
            onSelectBloodGroup={selectBloodGroup}
          />
        </aside>

        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink-muted">
              {isSearching ? (
                'Searching…'
              ) : (
                <>
                  <span className="font-bold text-ink">{total}</span>{' '}
                  {total === 1 ? 'donor' : 'donors'} found
                </>
              )}
            </p>
          </div>

          {isSearching ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <DonorCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-white px-6 py-14 text-center">
              <h3 className="text-lg font-bold text-ink">Couldn’t load donors</h3>
              <p className="mt-2 max-w-sm text-sm text-ink-muted">{error}</p>
              <Button variant="outline" className="mt-5" onClick={search}>
                Try again
              </Button>
            </div>
          ) : total === 0 ? (
            <EmptyDonorsState onClear={handleClearFilters} />
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                {visibleResults.map((donor) => (
                  <DonorCard
                    key={donor.id}
                    donor={donor}
                    onViewDetails={openDetails}
                  />
                ))}
              </div>

              {hasMore && (
                <div className="mt-6 flex justify-center">
                  <Button
                    variant="outline"
                    onClick={loadMore}
                    disabled={isLoadingMore}
                  >
                    {isLoadingMore ? 'Loading…' : 'Load More Donors'}
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <DonorDetailsModal
        donor={selectedDonor}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </div>
  )
}
