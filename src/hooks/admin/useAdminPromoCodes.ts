'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'
import { LookupItem } from './useAdminVehicles'

export type PromoCodeType = 'GLOBAL' | 'PER_VEHICLE'
export type PromoStatus = 'ACTIVE' | 'SCHEDULED' | 'EXPIRED' | 'USED_UP'

interface NamedEntity {
	_id?: string
	name?: string
}

interface PromoVehicle {
	_id: string
	year?: number
	brand?: NamedEntity | string | null
	model?: NamedEntity | string | null
}

interface VehicleOptionSource {
	_id: string
	year: number
	brand?: NamedEntity | null
	model?: NamedEntity | null
}

interface PromoCodeLookups {
	brands: LookupItem[]
	models: LookupItem[]
}

export interface AdminPromoCode {
	_id: string
	code: string
	type: PromoCodeType
	vehicle?: PromoVehicle | null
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
	vehicle?: string
	discountPercentage: number
	startDate: string
	endDate: string
	usageLimit: number
}

interface VehicleOptionSource {
	_id: string
	year: number
	brand?: NamedEntity | null
	model?: NamedEntity | null
}

export const PROMO_TYPE_OPTIONS = [
	{ label: 'All vehicles', value: 'GLOBAL' },
	{ label: 'Single vehicle', value: 'PER_VEHICLE' },
]

export const PROMO_STATUS_OPTIONS = [
	{ label: 'Active', value: 'ACTIVE' },
	{ label: 'Scheduled', value: 'SCHEDULED' },
	{ label: 'Expired', value: 'EXPIRED' },
	{ label: 'Used up', value: 'USED_UP' },
]

export const getPromoStatus = (code: AdminPromoCode): PromoStatus => {
	const now = Date.now()
	if (code.usageLimit > 0 && code.usageCount >= code.usageLimit)
		return 'USED_UP'
	if (now < new Date(code.startDate).getTime()) return 'SCHEDULED'
	if (now > new Date(code.endDate).getTime()) return 'EXPIRED'
	return 'ACTIVE'
}

const nameOf = (value?: { name?: string } | string | null) =>
	value && typeof value === 'object' ? (value.name ?? '') : ''

export const getPromoVehicleLabel = (code: AdminPromoCode) => {
	if (code.type !== 'PER_VEHICLE') return 'All vehicles'
	const vehicle = code.vehicle
	if (!vehicle || typeof vehicle !== 'object') return 'Vehicle removed'
	return (
		[nameOf(vehicle.brand), nameOf(vehicle.model), vehicle.year]
			.filter(Boolean)
			.join(' ') || 'Vehicle'
	)
}

const QUERY_KEY = ['admin', 'promo-codes']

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

	const { data: vehicles = [] } = useQuery<VehicleOptionSource[]>({
		queryKey: ['admin', 'vehicles'],
		queryFn: async () => (await api.get('/vehicles')).data.data,
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const vehicleOptions = useMemo(
		() =>
			vehicles
				.map(vehicle => ({
					label:
						[vehicle.brand?.name, vehicle.model?.name, vehicle.year]
							.filter(Boolean)
							.join(' ') || vehicle._id,
					value: vehicle._id,
				}))
				.sort((a, b) => a.label.localeCompare(b.label)),
		[vehicles],
	)

	const table = useAdminTable<AdminPromoCode>({
		items: promoCodes,
		sorters: {
			code: code => code.code,
			discount: code => code.discountPercentage,
			appliesTo: code => getPromoVehicleLabel(code),
			valid: code => new Date(code.startDate),
			used: code => code.usageCount,
			status: code =>
				PROMO_STATUS_OPTIONS.findIndex(
					option => option.value === getPromoStatus(code),
				),
		},
		getSearchText: code => `${code.code} ${getPromoVehicleLabel(code)}`,
		filters: {
			status: (code, value) => getPromoStatus(code) === value,
			type: (code, value) => code.type === value,
		},
	})

	const statusCounts = useMemo(
		() =>
			promoCodes.reduce<Record<string, number>>((acc, code) => {
				const status = getPromoStatus(code)
				acc[status] = (acc[status] || 0) + 1
				return acc
			}, {}),
		[promoCodes],
	)

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: ['admin'] })

	const createMutation = useMutation({
		mutationFn: async (values: PromoCodeFormValues) =>
			(await api.post('/promo-codes', values)).data.data,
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
		}) => (await api.patch(`/promo-codes/${id}`, values)).data.data,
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

	return {
		promoCodes: table.rows,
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
		statusCounts,
		vehicleOptions,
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
