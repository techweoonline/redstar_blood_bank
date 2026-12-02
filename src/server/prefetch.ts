import { connectDB } from '@/lib/db'
import {
  filterDonors,
  getBloodGroupStats,
  getCommunityStats,
  isValidBloodGroup,
} from '@/server/donorService'
import type {
  BloodGroupStat,
  CommunityStats,
  DonorFilters,
  PaginatedDonors,
} from '@/types/donor'

const PAGE_SIZE = 6

export type HomePrefetch = {
  stats: CommunityStats
  bloodGroupStats: BloodGroupStat[]
}

export type DonorsPrefetch = {
  filters: DonorFilters
  page: PaginatedDonors
}

export async function prefetchHomeData(): Promise<HomePrefetch | null> {
  try {
    await connectDB()
    const [stats, bloodGroupStats] = await Promise.all([
      getCommunityStats(),
      getBloodGroupStats(),
    ])
    return { stats, bloodGroupStats }
  } catch (err) {
    console.error('Failed to prefetch home data', err)
    return null
  }
}

export function parseDonorSearchParams(
  searchParams: Record<string, string | string[] | undefined>
): DonorFilters {
  const bloodRaw = firstParam(searchParams.bloodGroup)
  const availabilityRaw = firstParam(searchParams.availability)

  return {
    bloodGroup:
      bloodRaw && isValidBloodGroup(bloodRaw) ? bloodRaw : 'all',
    location: '',
    availability:
      availabilityRaw === 'available' || availabilityRaw === 'all'
        ? availabilityRaw
        : 'all',
    sortBy: 'availability',
  }
}

export async function prefetchDonorsData(
  searchParams: Record<string, string | string[] | undefined>
): Promise<DonorsPrefetch | null> {
  const filters = parseDonorSearchParams(searchParams)

  try {
    await connectDB()
    const page = await filterDonors({
      ...filters,
      page: 1,
      limit: PAGE_SIZE,
    })
    return { filters, page }
  } catch (err) {
    console.error('Failed to prefetch donors', err)
    return null
  }
}

function firstParam(
  value: string | string[] | undefined
): string | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}
