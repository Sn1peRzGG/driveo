'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

export interface AdminCity {
	_id: string
	name: string
	createdAt?: string
}

export interface CityFormValues {
	name: string
}

const QUERY_KEY = ['admin', 'cities']
const LOOKUP_KEY = ['admin', 'lookups', 'cities']

export function useAdminCities() {
	const queryClient = useQueryClient()

	const {
		data: cities = [],
		isLoading,
		error,
	} = useQuery<AdminCity[]>({
		queryKey: QUERY_KEY,
		queryFn: async () => {
			const res = await api.get('/cities')
			return res.data.data ?? res.data
		},
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const table = useAdminTable<AdminCity>({
		items: cities,
		getSearchText: city => [city._id, city.name].filter(Boolean).join(' '),
	})

	const invalidate = () => {
		queryClient.invalidateQueries({ queryKey: QUERY_KEY })
		queryClient.invalidateQueries({ queryKey: LOOKUP_KEY })
	}

	const createMutation = useMutation({
		mutationFn: async (values: CityFormValues) =>
			(await api.post('/cities', { name: values.name.trim() })).data,
		onSuccess: () => {
			toast.success('City created')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const updateMutation = useMutation({
		mutationFn: async ({
			id,
			values,
		}: {
			id: string
			values: CityFormValues
		}) => (await api.patch(`/cities/${id}`, { name: values.name.trim() })).data,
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
		isLoading,
		isSaving: createMutation.isPending || updateMutation.isPending,
		isDeleting: deleteMutation.isPending,
		createCity: (values: CityFormValues, onSuccess?: () => void) =>
			createMutation.mutate(values, { onSuccess }),
		updateCity: (id: string, values: CityFormValues, onSuccess?: () => void) =>
			updateMutation.mutate({ id, values }, { onSuccess }),
		deleteCity: (id: string, onSuccess?: () => void) =>
			deleteMutation.mutate(id, { onSuccess }),
	}
}
