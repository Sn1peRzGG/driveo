'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { AdminCity, AdminOneWayFee } from '@/src/types/adminCatalog'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'

interface VehicleCityRef {
	city?: { _id: string } | null
}

const QUERY_KEY = ['admin', 'cities']

export function useAdminCities() {
	const queryClient = useQueryClient()

	const {
		data: cities = [],
		isLoading,
		error,
	} = useQuery<AdminCity[]>({
		queryKey: QUERY_KEY,
		queryFn: async () => (await api.get('/cities')).data.data,
	})

	const { data: vehicles = [] } = useQuery<VehicleCityRef[]>({
		queryKey: ['admin', 'vehicles'],
		queryFn: async () => (await api.get('/vehicles')).data.data,
	})

	const { data: fees = [] } = useQuery<AdminOneWayFee[]>({
		queryKey: ['admin', 'one-way-fees'],
		queryFn: async () => (await api.get('/one-way-fees')).data.data,
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const stats = useMemo(() => {
		const result = new Map<string, { vehicles: number; routes: number }>()
		const entry = (id: string) => {
			if (!result.has(id)) result.set(id, { vehicles: 0, routes: 0 })
			return result.get(id)!
		}
		vehicles.forEach(vehicle => {
			if (vehicle.city?._id) entry(vehicle.city._id).vehicles += 1
		})
		fees.forEach(fee => {
			if (fee.originCity) entry(fee.originCity._id).routes += 1
			if (fee.destinationCity) entry(fee.destinationCity._id).routes += 1
		})
		return result
	}, [vehicles, fees])

	const table = useAdminTable<AdminCity>({
		items: cities,
		sorters: {
			city: city => city.name,
			vehicles: city => stats.get(city._id)?.vehicles ?? 0,
			routes: city => stats.get(city._id)?.routes ?? 0,
			created: city => new Date(city.createdAt),
		},
		getSearchText: city => `${city._id} ${city.name}`,
	})

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: ['admin'] })

	const createMutation = useMutation({
		mutationFn: async (name: string) =>
			(await api.post('/cities', { name })).data.data,
		onSuccess: () => {
			toast.success('City created')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const updateMutation = useMutation({
		mutationFn: async ({ id, name }: { id: string; name: string }) =>
			(await api.patch(`/cities/${id}`, { name })).data.data,
		onSuccess: () => {
			toast.success('City updated')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const deleteMutation = useMutation({
		mutationFn: async (id: string) => (await api.delete(`/cities/${id}`)).data,
		onSuccess: () => {
			toast.success('City deleted')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	return {
		cities: table.rows,
		allCities: cities,
		total: table.total,
		page: table.page,
		pages: table.pages,
		limit: table.limit,
		search: table.search,
		hasActiveFilters: table.hasActiveFilters,
		setSearch: table.setSearch,
		setPage: table.setPage,
		setLimit: table.setLimit,
		resetFilters: table.resetFilters,
		sort: table.sort,
		setSort: table.setSort,
		getStats: (cityId: string) =>
			stats.get(cityId) ?? { vehicles: 0, routes: 0 },
		isLoading,
		isSaving: createMutation.isPending || updateMutation.isPending,
		isDeleting: deleteMutation.isPending,
		createCity: (name: string, onSuccess?: () => void) =>
			createMutation.mutate(name, { onSuccess }),
		updateCity: (id: string, name: string, onSuccess?: () => void) =>
			updateMutation.mutate({ id, name }, { onSuccess }),
		deleteCity: (id: string, onSuccess?: () => void) =>
			deleteMutation.mutate(id, { onSuccess }),
	}
}
