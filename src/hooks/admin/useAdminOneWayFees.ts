'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import type { AdminCity, AdminOneWayFee } from '@/src/types/adminCatalog'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'

export interface OneWayFeeFormValues {
	originCity: string
	destinationCity: string
	fee: number
	bothWays: boolean
}

const QUERY_KEY = ['admin', 'one-way-fees']

export function useAdminOneWayFees() {
	const queryClient = useQueryClient()

	const {
		data: fees = [],
		isLoading,
		error,
	} = useQuery<AdminOneWayFee[]>({
		queryKey: QUERY_KEY,
		queryFn: async () => (await api.get('/one-way-fees')).data.data,
	})

	const { data: cities = [] } = useQuery<AdminCity[]>({
		queryKey: ['admin', 'cities'],
		queryFn: async () => (await api.get('/cities')).data.data,
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const cityOptions = useMemo(
		() =>
			cities
				.map(city => ({ label: city.name, value: city._id }))
				.sort((a, b) => a.label.localeCompare(b.label)),
		[cities],
	)

	const table = useAdminTable<AdminOneWayFee>({
		items: fees,
		sorters: {
			route: fee =>
				`${fee.originCity?.name ?? ''} ${fee.destinationCity?.name ?? ''}`,
			fee: fee => fee.fee,
			updated: fee => new Date(fee.updatedAt),
		},
		getSearchText: fee =>
			`${fee.originCity?.name ?? ''} ${fee.destinationCity?.name ?? ''} ${fee.fee}`,
		filters: {
			origin: (fee, value) => fee.originCity?._id === value,
			destination: (fee, value) => fee.destinationCity?._id === value,
		},
	})

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: ['admin'] })

	const createMutation = useMutation({
		mutationFn: async (values: OneWayFeeFormValues) => {
			await api.post('/one-way-fees', {
				originCity: values.originCity,
				destinationCity: values.destinationCity,
				fee: values.fee,
			})
			if (values.bothWays) {
				await api.post('/one-way-fees', {
					originCity: values.destinationCity,
					destinationCity: values.originCity,
					fee: values.fee,
				})
			}
		},
		onSuccess: () => {
			toast.success('One-way fee saved')
			invalidate()
		},
		onError: err => {
			toast.error(getApiError(err))
			invalidate()
		},
	})

	const updateMutation = useMutation({
		mutationFn: async ({ id, fee }: { id: string; fee: number }) =>
			(await api.patch(`/one-way-fees/${id}`, { fee })).data.data,
		onSuccess: () => {
			toast.success('One-way fee updated')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const deleteMutation = useMutation({
		mutationFn: async (id: string) =>
			(await api.delete(`/one-way-fees/${id}`)).data,
		onSuccess: () => {
			toast.success('One-way fee deleted')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	return {
		fees: table.rows,
		allFees: fees,
		total: table.total,
		page: table.page,
		pages: table.pages,
		limit: table.limit,
		search: table.search,
		filters: table.filters,
		hasActiveFilters: table.hasActiveFilters,
		setSearch: table.setSearch,
		setFilter: table.setFilter,
		setPage: table.setPage,
		setLimit: table.setLimit,
		resetFilters: table.resetFilters,
		sort: table.sort,
		setSort: table.setSort,
		cityOptions,
		isLoading,
		isSaving: createMutation.isPending || updateMutation.isPending,
		isDeleting: deleteMutation.isPending,
		createFee: (values: OneWayFeeFormValues, onSuccess?: () => void) =>
			createMutation.mutate(values, { onSuccess }),
		updateFee: (id: string, fee: number, onSuccess?: () => void) =>
			updateMutation.mutate({ id, fee }, { onSuccess }),
		deleteFee: (id: string, onSuccess?: () => void) =>
			deleteMutation.mutate(id, { onSuccess }),
	}
}
