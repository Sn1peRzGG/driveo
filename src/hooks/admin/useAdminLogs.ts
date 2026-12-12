'use client'

import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { getNextSort, type SortState } from '@/src/lib/tableSort'
import type {
	AdminLog,
	GlobalLog,
	LogEntry,
	LogKind,
	LogsPage,
} from '@/src/types/logs'
import { useQuery } from '@tanstack/react-query'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'

export type LogsConnection = 'connecting' | 'open' | 'paused'

const FILTER_KEYS: Record<LogKind, string[]> = {
	global: ['level', 'method', 'statusClass', 'role', 'event', 'range'],
	admin: ['action', 'resource', 'role', 'success', 'range'],
}

const RANGE_MS: Record<string, number> = {
	hour: 60 * 60 * 1000,
	day: 24 * 60 * 60 * 1000,
	'3days': 3 * 24 * 60 * 60 * 1000,
}

const includesText = (values: (string | null | undefined)[], search: string) =>
	values.some(value => value?.toLowerCase().includes(search))

function matchesFilters(
	kind: LogKind,
	log: LogEntry,
	filters: Record<string, string>,
	search: string,
) {
	const query = search.trim().toLowerCase()

	if (kind === 'global') {
		const entry = log as GlobalLog
		if (filters.level !== 'all' && entry.level !== filters.level) return false
		if (filters.method !== 'all' && entry.method !== filters.method)
			return false
		if (
			filters.statusClass !== 'all' &&
			Math.floor(entry.statusCode / 100) !== parseInt(filters.statusClass, 10)
		) {
			return false
		}
		if (
			filters.role !== 'all' &&
			(entry.userRole ?? 'anonymous') !== filters.role
		) {
			return false
		}
		if (
			filters.event !== 'all' &&
			(filters.event === 'any' ? !entry.event : entry.event !== filters.event)
		) {
			return false
		}
		return (
			!query ||
			includesText(
				[
					entry.path,
					entry.userId,
					entry.ip,
					entry.errorMessage,
					entry.eventEmail,
					entry.eventUserId,
				],
				query,
			)
		)
	}

	const entry = log as AdminLog
	if (filters.action !== 'all' && entry.action !== filters.action) return false
	if (filters.resource !== 'all' && entry.resource !== filters.resource)
		return false
	if (filters.role !== 'all' && entry.actorRole !== filters.role) return false
	if (filters.success !== 'all' && String(entry.success) !== filters.success) {
		return false
	}
	return (
		!query ||
		includesText(
			[
				entry.actorName,
				entry.actorEmail,
				entry.resource,
				entry.resourceId,
				entry.path,
				entry.errorMessage,
			],
			query,
		)
	)
}

export function useAdminLogs(kind: LogKind) {
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()

	const search = searchParams.get('search') || ''
	const pageParam = parseInt(searchParams.get('page') || '1', 10)
	const page = Math.max(1, pageParam || 1)
	const limitParam = parseInt(searchParams.get('limit') || '', 10)
	const limit = ADMIN_LIMIT_OPTIONS.includes(limitParam)
		? limitParam
		: ADMIN_LIMIT_OPTIONS[0]

	const sortKey = searchParams.get('sort')
	const sort: SortState | null = sortKey
		? {
				key: sortKey,
				direction: searchParams.get('order') === 'desc' ? 'desc' : 'asc',
			}
		: null
	const sortSignature = sort ? `${sort.key}:${sort.direction}` : ''
	const isDefaultSort =
		!sort || (sort.key === 'createdAt' && sort.direction === 'desc')

	const filterKeys = FILTER_KEYS[kind]
	const filters = useMemo(
		() =>
			Object.fromEntries(
				filterKeys.map(key => [key, searchParams.get(key) || 'all']),
			) as Record<string, string>,
		[filterKeys, searchParams],
	)
	const filtersSignature = JSON.stringify(filters)

	const [isLive, setIsLive] = useState(true)
	const [connection, setConnection] = useState<LogsConnection>('connecting')
	const [liveLogs, setLiveLogs] = useState<LogEntry[]>([])
	const [pendingCount, setPendingCount] = useState(0)

	const stateRef = useRef({ page, limit, search, filters, isDefaultSort })

	useEffect(() => {
		stateRef.current = { page, limit, search, filters, isDefaultSort }
	})

	const { data, isLoading, isFetching, error, refetch } = useQuery<LogsPage>({
		queryKey: [
			'admin',
			'logs',
			kind,
			page,
			limit,
			search,
			filtersSignature,
			sortSignature,
		],
		queryFn: async () => {
			const params: Record<string, string | number | undefined> = {
				page,
				limit,
				search: search || undefined,
				sortBy: sort?.key,
				sortOrder: sort?.direction,
			}
			filterKeys.forEach(key => {
				if (key !== 'range' && filters[key] !== 'all')
					params[key] = filters[key]
			})
			if (RANGE_MS[filters.range]) {
				params.from = new Date(
					Date.now() - RANGE_MS[filters.range],
				).toISOString()
			}
			return (await api.get(`/logs/${kind}`, { params })).data.data
		},
		placeholderData: previous => previous,
		refetchOnWindowFocus: false,
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	useEffect(() => {
		setLiveLogs([])
		setPendingCount(0)
	}, [page, limit, search, filtersSignature, sortSignature])

	useEffect(() => {
		if (!isLive) {
			setConnection('paused')
			return
		}

		setConnection('connecting')
		const source = new EventSource(
			`${api.defaults.baseURL ?? ''}/logs/${kind}/stream`,
			{ withCredentials: true },
		)

		source.onopen = () => setConnection('open')
		source.onerror = () => setConnection('connecting')
		source.addEventListener('log', event => {
			try {
				const log = JSON.parse((event as MessageEvent<string>).data) as LogEntry
				const current = stateRef.current

				if (!matchesFilters(kind, log, current.filters, current.search)) return

				if (current.page !== 1 || !current.isDefaultSort) {
					setPendingCount(count => count + 1)
					return
				}

				setLiveLogs(previous =>
					[log, ...previous.filter(item => item._id !== log._id)].slice(
						0,
						current.limit,
					),
				)
			} catch {
				return
			}
		})

		return () => source.close()
	}, [isLive, kind])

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

	const fetched = data?.data ?? []
	const fetchedIds = new Set(fetched.map(item => item._id))
	const liveOnly = liveLogs.filter(item => !fetchedIds.has(item._id))
	const rows = page === 1 ? [...liveOnly, ...fetched].slice(0, limit) : fetched

	const hasActiveFilters =
		!!search || filterKeys.some(key => filters[key] !== 'all')

	return {
		rows,
		total: (data?.meta.total ?? 0) + (page === 1 ? liveOnly.length : 0),
		page,
		pages: data?.meta.pages ?? 1,
		limit,
		search,
		filters,
		hasActiveFilters,
		isLive,
		connection,
		pendingCount,
		isLoading,
		isFetching,
		setIsLive,
		setSearch: (value: string) => setParams({ search: value }),
		setFilter: (key: string, value: string) => setParams({ [key]: value }),
		setPage: (value: number) =>
			setParams({ page: value > 1 ? String(value) : null }, false),
		setLimit: (value: number) => setParams({ limit: String(value) }),
		sort,
		setSort: (key: string) => {
			const next = getNextSort(sort, key)
			setParams({
				sort: next?.key ?? null,
				order: next?.direction === 'desc' ? 'desc' : null,
			})
		},
		resetFilters: () =>
			setParams({
				search: null,
				...Object.fromEntries(filterKeys.map(key => [key, null])),
			}),
		showLatest: () => {
			setPendingCount(0)
			setParams({ page: null }, false)
			refetch()
		},
		refresh: () => {
			setLiveLogs([])
			setPendingCount(0)
			refetch()
		},
	}
}
