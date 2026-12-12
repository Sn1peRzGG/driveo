'use client'

import {
	compareValues,
	getNextSort,
	type SortDirection,
	type SortState,
	type SortValue,
} from '@/src/lib/tableSort'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

export const ADMIN_LIMIT_OPTIONS = [50, 100]

interface UseAdminTableOptions<T> {
	items: T[]
	getSearchText: (item: T) => string
	filters?: Record<string, (item: T, value: string) => boolean>
	sorters?: Record<string, (item: T) => SortValue>
}

export function useAdminTable<T>({
	items,
	getSearchText,
	filters = {},
	sorters = {},
}: UseAdminTableOptions<T>) {
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()

	const search = searchParams.get('search') || ''
	const pageParam = parseInt(searchParams.get('page') || '1', 10)
	const limitParam = parseInt(searchParams.get('limit') || '', 10)
	const limit = ADMIN_LIMIT_OPTIONS.includes(limitParam)
		? limitParam
		: ADMIN_LIMIT_OPTIONS[0]

	const sortKey = searchParams.get('sort')
	const sortDirection: SortDirection =
		searchParams.get('order') === 'desc' ? 'desc' : 'asc'
	const sort: SortState | null =
		sortKey && sorters[sortKey]
			? { key: sortKey, direction: sortDirection }
			: null

	const filterKeys = Object.keys(filters)
	const activeFilters = Object.fromEntries(
		filterKeys.map(key => [key, searchParams.get(key) || 'all']),
	) as Record<string, string>

	const query = search.trim().toLowerCase()

	const filtered = items.filter(item => {
		if (query && !getSearchText(item).toLowerCase().includes(query)) {
			return false
		}
		return filterKeys.every(
			key =>
				activeFilters[key] === 'all' || filters[key](item, activeFilters[key]),
		)
	})

	const sorted = sort
		? [...filtered].sort((a, b) =>
				compareValues(
					sorters[sort.key](a),
					sorters[sort.key](b),
					sort.direction,
				),
			)
		: filtered

	const total = sorted.length
	const pages = Math.max(1, Math.ceil(total / limit))
	const page = Math.min(Math.max(1, pageParam || 1), pages)
	const rows = sorted.slice((page - 1) * limit, page * limit)

	const setParams = (
		entries: Record<string, string | null>,
		resetPage = true,
	) => {
		const params = new URLSearchParams(searchParams.toString())

		Object.entries(entries).forEach(([key, value]) => {
			if (!value || value === 'all') params.delete(key)
			else params.set(key, value)
		})

		if (resetPage) params.delete('page')

		const queryString = params.toString()
		router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
			scroll: false,
		})
	}

	const hasActiveFilters =
		!!query || filterKeys.some(key => activeFilters[key] !== 'all')

	return {
		rows,
		total,
		page,
		pages,
		limit,
		search,
		sort,
		filters: activeFilters,
		hasActiveFilters,
		setSearch: (value: string) => setParams({ search: value }),
		setFilter: (key: string, value: string) => setParams({ [key]: value }),
		setSort: (key: string) => {
			const next = getNextSort(sort, key)
			setParams({
				sort: next?.key ?? null,
				order: next?.direction === 'desc' ? 'desc' : null,
			})
		},
		setPage: (value: number) =>
			setParams({ page: value > 1 ? String(value) : null }, false),
		setLimit: (value: number) => setParams({ limit: String(value) }),
		resetFilters: () =>
			setParams({
				search: null,
				...Object.fromEntries(filterKeys.map(key => [key, null])),
			}),
	}
}
