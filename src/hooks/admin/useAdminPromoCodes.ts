'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

export type PromoCodeType = 'GLOBAL' | 'PER_VEHICLE'

interface VehicleReference {
	_id: string
	year?: number
	brand?: { _id: string; name: string } | string
	model?: { _id: string; name: string } | string
}

export interface AdminPromoCode {
	_id: string
	code: string
	type: PromoCodeType
	vehicle?: VehicleReference | string | null
	discountPercentage: number
	startDate: string
	endDate: string
	usageLimit: number
	usageCount: number
	createdAt: string
}

export interface PromoCodeFormValues {
	code: string
	type: PromoCodeType
	vehicle: string
	discountPercentage: string
	startDate: string
	endDate: string
	usageLimit: string
}

export interface LookupItem {
	_id: string
	name: string
	brand?: string | { _id: string } | null
}

export interface PromoCodeLookups {
	brands: LookupItem[]
	models: LookupItem[]
}

export const PROMO_TYPE_OPTIONS = [
	{ label: 'Global', value: 'GLOBAL' },
	{ label: 'Per Vehicle', value: 'PER_VEHICLE' },
]

const QUERY_KEY = ['admin', 'promo-codes']
const LOOKUP_STALE_TIME = 1000 * 60 * 10

const useLookup = (key: string, path: string) =>
	useQuery<LookupItem[]>({
		queryKey: ['admin', 'lookups', key],
		queryFn: async () => (await api.get(path)).data.data,
		staleTime: LOOKUP_STALE_TIME,
	})

const buildPayload = (values: PromoCodeFormValues) => ({
	code: values.code.trim().toUpperCase(),
	type: values.type,
	vehicle: values.type === 'PER_VEHICLE' ? values.vehicle : undefined,
	discountPercentage: Number(values.discountPercentage),
	startDate: values.startDate,
	endDate: values.endDate,
	usageLimit: Number(values.usageLimit) || 0,
})

export function useAdminPromoCodes() {
	const queryClient = useQueryClient()

	const {
		data: promoCodes = [],
		isLoading,
		error,
	} = useQuery<AdminPromoCode[]>({
		queryKey: QUERY_KEY,
		queryFn: async () => (await api.get('/promo-codes')).data.data,
	})

	const { data: brands = [] } = useLookup('brands', '/brands')
	const { data: models = [] } = useLookup('models', '/models')

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const table = useAdminTable<AdminPromoCode>({
		items: promoCodes,
		getSearchText: promo => {
			const vehicleRef = promo.vehicle
			const vehicleName =
				vehicleRef && typeof vehicleRef === 'object'
					? `${typeof vehicleRef.brand === 'object' ? (vehicleRef.brand?.name ?? '') : ''} ${typeof vehicleRef.model === 'object' ? (vehicleRef.model?.name ?? '') : ''}`
					: ''
			return [promo._id, promo.code, promo.type, vehicleName]
				.filter(Boolean)
				.join(' ')
		},
		filters: {
			type: (promo, value) => promo.type === value,
			status: (promo, value) => {
				const now = Date.now()
				const start = new Date(promo.startDate).getTime()
				const end = new Date(promo.endDate).getTime()
				const isExhausted =
					promo.usageLimit > 0 && promo.usageCount >= promo.usageLimit
				const isActive = now >= start && now <= end && !isExhausted
				return value === 'active' ? isActive : !isActive
			},
		},
	})

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: QUERY_KEY })

	const createMutation = useMutation({
		mutationFn: async (values: PromoCodeFormValues) =>
			(await api.post('/promo-codes', buildPayload(values))).data.data,
		onSuccess: () => {
			toast.success('Promo code created')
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
			values: PromoCodeFormValues
		}) =>
			(await api.patch(`/promo-codes/${id}`, buildPayload(values))).data.data,
		onSuccess: () => {
			toast.success('Promo code updated')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const deleteMutation = useMutation({
		mutationFn: async (id: string) =>
			(await api.delete(`/promo-codes/${id}`)).data,
		onSuccess: () => {
			toast.success('Promo code deleted')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const lookups: PromoCodeLookups = { brands, models }

	return {
		promoCodes: table.rows,
		allPromoCodes: promoCodes,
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
		lookups,
		isLoading,
		isSaving: createMutation.isPending || updateMutation.isPending,
		isDeleting: deleteMutation.isPending,
		createPromoCode: (values: PromoCodeFormValues, onSuccess?: () => void) =>
			createMutation.mutate(values, { onSuccess }),
		updatePromoCode: (
			id: string,
			values: PromoCodeFormValues,
			onSuccess?: () => void,
		) => updateMutation.mutate({ id, values }, { onSuccess }),
		deletePromoCode: (id: string, onSuccess?: () => void) =>
			deleteMutation.mutate(id, { onSuccess }),
	}
}
