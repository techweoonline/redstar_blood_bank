'use client'

import { useEffect, useState } from 'react'
import { AwarenessSection } from '@/components/home/AwarenessSection'
import { BloodGroupGrid } from '@/components/home/BloodGroupGrid'
import { FAQSection } from '@/components/home/FAQSection'
import { HeroSection } from '@/components/home/HeroSection'
import { getBloodGroupStats, getCommunityStats } from '@/lib/api'
import { BLOOD_GROUPS } from '@/types/donor'
import type { BloodGroupStat, CommunityStats } from '@/types/donor'

const emptyStats: CommunityStats = {
  totalDonors: 0,
  bloodGroupsAvailable: 0,
  areasCovered: 0,
}

const fallbackGroups: BloodGroupStat[] = BLOOD_GROUPS.map((group) => ({
  group,
  count: 0,
}))

interface HomePageProps {
  initialStats?: CommunityStats
  initialBloodGroupStats?: BloodGroupStat[]
}

export function HomePage({
  initialStats,
  initialBloodGroupStats,
}: HomePageProps) {
  const hasInitial = initialStats != null && initialBloodGroupStats != null
  const [stats, setStats] = useState<CommunityStats>(
    initialStats ?? emptyStats
  )
  const [bloodGroupStats, setBloodGroupStats] = useState<BloodGroupStat[]>(
    initialBloodGroupStats ?? fallbackGroups
  )
  const [statsLoading, setStatsLoading] = useState(!hasInitial)

  useEffect(() => {
    if (hasInitial) return

    let cancelled = false

    async function load() {
      try {
        const [community, groups] = await Promise.all([
          getCommunityStats(),
          getBloodGroupStats(),
        ])
        if (!cancelled) {
          setStats(community)
          setBloodGroupStats(groups)
        }
      } catch {
        if (!cancelled) {
          setStats(emptyStats)
          setBloodGroupStats(fallbackGroups)
        }
      } finally {
        if (!cancelled) setStatsLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [hasInitial])

  return (
    <>
      <HeroSection stats={stats} loading={statsLoading} />
      <BloodGroupGrid stats={bloodGroupStats} />
      <AwarenessSection />
      <FAQSection />
    </>
  )
}
