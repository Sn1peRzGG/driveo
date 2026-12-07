'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

interface Reference {
	_id: string
	name: string
}

export interface AdminOneWayFee {
	_id: string
	originCity: Reference
	destinationCity: Reference
	fee: number
	createdAt: string
}

export interface OneWayFeeFormValues {
	originCity: string
	destinationCity: string
	fee: string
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
		queryFn: async () =>
			(await api.get('/one-way-fees')).data.data ||
			(await api.get('/one-way-fees')).data,
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const table = useAdminTable<AdminOneWayFee>({
		items: fees,
		getSearchText: fee =>
			[fee._id, fee.originCity?.name, fee.destinationCity?.name, fee.fee]
				.filter(Boolean)
				.join(' '),
		filters: {
			originCity: (fee, value) => fee.originCity?._id === value,
			destinationCity: (fee, value) => fee.destinationCity?._id === value,
		},
	})

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: QUERY_KEY })

	const createMutation = useMutation({
		mutationFn: async (values: OneWayFeeFormValues) =>
			(
				await api.post('/one-way-fees', {
					originCity: values.originCity,
					destinationCity: values.destinationCity,
					fee: Number(values.fee),
				})
			).data,
		onSuccess: () => {
			toast.success('One-way fee created')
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
			values: OneWayFeeFormValues
		}) =>
			(
				await api.patch(`/one-way-fees/${id}`, {
					originCity: values.originCity,
					destinationCity: values.destinationCity,
					fee: Number(values.fee),
				})
			).data,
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
		isLoading,
		isSaving: createMutation.isPending || updateMutation.isPending,
		isDeleting: deleteMutation.isPending,
		createFee: (values: OneWayFeeFormValues, onSuccess?: () => void) =>
			createMutation.mutate(values, { onSuccess }),
		updateFee: (
			id: string,
			values: OneWayFeeFormValues,
			onSuccess?: () => void,
		) => updateMutation.mutate({ id, values }, { onSuccess }),
		deleteFee: (id: string, onSuccess?: () => void) =>
			deleteMutation.mutate(id, { onSuccess }),
	}
}
