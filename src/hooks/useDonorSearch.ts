'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { getDonors } from '@/lib/api'
import type { Donor, DonorFilters, PaginatedDonors } from '@/types/donor'

const PAGE_SIZE = 6

export const defaultDonorFilters: DonorFilters = {
  bloodGroup: 'all',
  location: '',
  availability: 'all',
  sortBy: 'availability',
}

export function useDonorSearch(
  initialFilters?: Partial<DonorFilters>,
  initialPage?: PaginatedDonors | null
) {
  const startingFilters: DonorFilters = {
    ...defaultDonorFilters,
    ...initialFilters,
  }

  const [filters, setFilters] = useState<DonorFilters>(startingFilters)
  const [appliedFilters, setAppliedFilters] =
    useState<DonorFilters>(startingFilters)
  const [results, setResults] = useState<Donor[]>(initialPage?.data ?? [])
  const [page, setPage] = useState(initialPage?.page ?? 1)
  const [total, setTotal] = useState(initialPage?.total ?? 0)
  const [hasMore, setHasMore] = useState(initialPage?.hasMore ?? false)
  const [isSearching, setIsSearching] = useState(!initialPage)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const requestIdRef = useRef(0)
  const skipInitialFetch = useRef(Boolean(initialPage))

  const fetchPage = useCallback(
    async (next: DonorFilters, pageNumber: number, append: boolean) => {
      const requestId = ++requestIdRef.current

      if (append) {
        setIsLoadingMore(true)
      } else {
        setIsSearching(true)
        setError(null)
      }

      try {
        const response = await getDonors({
          ...next,
          page: pageNumber,
          limit: PAGE_SIZE,
        })

        if (requestId !== requestIdRef.current) return

        setResults((prev) =>
          append ? [...prev, ...response.data] : response.data
        )
        setTotal(response.total)
        setHasMore(response.hasMore)
        setPage(response.page)
        setError(null)
      } catch (err) {
        if (requestId !== requestIdRef.current) return

        if (!append) {
          setResults([])
          setTotal(0)
          setHasMore(false)
          setPage(1)
        }
        setError(
          err instanceof Error ? err.message : 'Failed to load donors'
        )
      } finally {
        if (requestId === requestIdRef.current) {
          setIsSearching(false)
          setIsLoadingMore(false)
        }
      }
    },
    []
  )

  useEffect(() => {
    if (skipInitialFetch.current) {
      skipInitialFetch.current = false
      return
    }
    void fetchPage(appliedFilters, 1, false)
  }, [appliedFilters, fetchPage])

  function updateFilter<K extends keyof DonorFilters>(
    key: K,
    value: DonorFilters[K]
  ) {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  function applyFilters(next: DonorFilters) {
    setFilters(next)
    setAppliedFilters(next)
  }

  function search() {
    applyFilters(filters)
  }

  function clearFilters() {
    applyFilters(defaultDonorFilters)
  }

  function loadMore() {
    if (!hasMore || isLoadingMore || isSearching) return
    void fetchPage(appliedFilters, page + 1, true)
  }

  const patchAndSearch = useCallback((patch: Partial<DonorFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }))
    setAppliedFilters((prev) => ({ ...prev, ...patch }))
  }, [])

  return {
    filters,
    appliedFilters,
    results,
    visibleResults: results,
    hasMore,
    isSearching,
    isLoadingMore,
    error,
    updateFilter,
    search,
    clearFilters,
    loadMore,
    patchAndSearch,
    total,
  }
}
