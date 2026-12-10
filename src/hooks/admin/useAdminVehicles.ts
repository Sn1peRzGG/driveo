'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'

export type Transmission = 'AUTOMATIC' | 'MANUAL'
export type FuelType = 'PETROL' | 'DIESEL' | 'HYBRID' | 'ELECTRIC'

interface Reference {
	_id: string
	name: string
}

export interface AdminVehicle {
	_id: string
	brand: Reference
	model: Reference
	year: number
	description: string
	images: string[]
	category: Reference
	city: Reference
	pricePerDay: number
	seats: number
	transmission: Transmission
	fuelType: FuelType
	doors: number
	features: string[]
	type: string
	isAvailable: boolean
	isDeleted?: boolean
}

export interface LookupItem {
	_id: string
	name: string
	brand?: string | { _id: string } | null
}

export interface VehicleLookups {
	brands: LookupItem[]
	models: LookupItem[]
	categories: LookupItem[]
	cities: LookupItem[]
}

export interface VehicleFormValues {
	brand: string
	model: string
	category: string
	city: string
	year: string
	pricePerDay: string
	seats: string
	doors: string
	transmission: Transmission
	fuelType: FuelType
	type: string
	description: string
	features: string[]
	isAvailable: boolean
	existingImages: string[]
	newImages: File[]
}

export const TRANSMISSION_OPTIONS = [
	{ label: 'Automatic', value: 'AUTOMATIC' },
	{ label: 'Manual', value: 'MANUAL' },
]

export const FUEL_TYPE_OPTIONS = [
	{ label: 'Petrol', value: 'PETROL' },
	{ label: 'Diesel', value: 'DIESEL' },
	{ label: 'Hybrid', value: 'HYBRID' },
	{ label: 'Electric', value: 'ELECTRIC' },
]

export const getVehicleName = (vehicle: AdminVehicle) =>
	`${vehicle.brand?.name ?? ''} ${vehicle.model?.name ?? ''}`.trim() ||
	'Unnamed vehicle'

const QUERY_KEY = ['admin', 'vehicles']
const LOOKUP_STALE_TIME = 1000 * 60 * 10

const uniqueOptions = (references: (Reference | undefined)[]) =>
	Array.from(
		new Map(
			references
				.filter((ref): ref is Reference => !!ref?._id)
				.map(ref => [ref._id, ref.name || ref._id]),
		),
		([value, label]) => ({ value, label }),
	).sort((a, b) => a.label.localeCompare(b.label))

const useLookup = (key: string, path: string) =>
	useQuery<LookupItem[]>({
		queryKey: ['admin', 'lookups', key],
		queryFn: async () => (await api.get(path)).data.data,
		staleTime: LOOKUP_STALE_TIME,
	})

const buildVehicleFormData = (values: VehicleFormValues, isUpdate: boolean) => {
	const formData = new FormData()
	formData.append('brand', values.brand)
	formData.append('model', values.model)
	formData.append('category', values.category)
	formData.append('city', values.city)
	formData.append('year', values.year)
	formData.append('pricePerDay', values.pricePerDay)
	formData.append('seats', values.seats)
	formData.append('doors', values.doors)
	formData.append('transmission', values.transmission)
	formData.append('fuelType', values.fuelType)
	formData.append('type', values.type)
	formData.append('description', values.description)
	formData.append('isAvailable', String(values.isAvailable))
	values.features.forEach(feature => formData.append('features[]', feature))
	if (isUpdate) {
		values.existingImages.forEach(image =>
			formData.append('existingImages[]', image),
		)
	}
	values.newImages.forEach(file => formData.append('images', file))
	return formData
}

export function useAdminVehicles() {
	const queryClient = useQueryClient()

	const {
		data: vehicles = [],
		isLoading,
		error,
	} = useQuery<AdminVehicle[]>({
		queryKey: QUERY_KEY,
		queryFn: async () => (await api.get('/vehicles/admin')).data.data,
	})

	const { data: brands = [] } = useLookup('brands', '/brands')
	const { data: models = [] } = useLookup('models', '/models')
	const { data: categories = [] } = useLookup('categories', '/categories')
	const { data: cities = [] } = useLookup('cities', '/cities')

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const table = useAdminTable<AdminVehicle>({
		items: vehicles,
		getSearchText: vehicle =>
			[
				vehicle._id,
				vehicle.brand?.name,
				vehicle.model?.name,
				vehicle.year,
				vehicle.type,
				vehicle.category?.name,
				vehicle.city?.name,
			]
				.filter(Boolean)
				.join(' '),
		filters: {
			brand: (vehicle, value) => vehicle.brand?._id === value,
			category: (vehicle, value) => vehicle.category?._id === value,
			city: (vehicle, value) => vehicle.city?._id === value,
			availability: (vehicle, value) =>
				value === 'available' ? vehicle.isAvailable : !vehicle.isAvailable,
		},
	})

	const filterOptions = useMemo(
		() => ({
			brands: uniqueOptions(vehicles.map(vehicle => vehicle.brand)),
			categories: uniqueOptions(vehicles.map(vehicle => vehicle.category)),
			cities: uniqueOptions(vehicles.map(vehicle => vehicle.city)),
		}),
		[vehicles],
	)

	const availableCount = useMemo(
		() => vehicles.filter(vehicle => vehicle.isAvailable).length,
		[vehicles],
	)

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: QUERY_KEY })

	const createMutation = useMutation({
		mutationFn: async (values: VehicleFormValues) =>
			(
				await api.post('/vehicles', buildVehicleFormData(values, false), {
					headers: { 'Content-Type': 'multipart/form-data' },
				})
			).data.data,
		onSuccess: () => {
			toast.success('Vehicle created')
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
			values: VehicleFormValues
		}) =>
			(
				await api.patch(`/vehicles/${id}`, buildVehicleFormData(values, true), {
					headers: { 'Content-Type': 'multipart/form-data' },
				})
			).data.data,
		onSuccess: () => {
			toast.success('Vehicle updated')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const availabilityMutation = useMutation({
		mutationFn: async ({
			id,
			isAvailable,
		}: {
			id: string
			isAvailable: boolean
		}) => (await api.patch(`/vehicles/${id}`, { isAvailable })).data.data,
		onSuccess: (_data, { isAvailable }) => {
			toast.success(
				isAvailable ? 'Vehicle is now available' : 'Vehicle hidden from rental',
			)
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const restoreMutation = useMutation({
		mutationFn: async (id: string) =>
			(
				await api.patch(`/vehicles/${id}`, {
					isDeleted: false,
					isAvailable: true,
				})
			).data.data,
		onSuccess: () => {
			toast.success('Vehicle restored')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const deleteMutation = useMutation({
		mutationFn: async (id: string) =>
			(await api.delete(`/vehicles/${id}`)).data,
		onSuccess: () => {
			toast.success('Vehicle deleted')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const lookups: VehicleLookups = { brands, models, categories, cities }

	return {
		vehicles: table.rows,
		allVehicles: vehicles,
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
		filterOptions,
		lookups,
		totalVehicles: vehicles.length,
		availableCount,
		isLoading,
		isSaving: createMutation.isPending || updateMutation.isPending,
		isTogglingAvailability: availabilityMutation.isPending,
		isRestoring: restoreMutation.isPending,
		restoreVehicle: (id: string, onSuccess?: () => void) =>
			restoreMutation.mutate(id, { onSuccess }),
		isDeleting: deleteMutation.isPending,
		createVehicle: (values: VehicleFormValues, onSuccess?: () => void) =>
			createMutation.mutate(values, { onSuccess }),
		updateVehicle: (
			id: string,
			values: VehicleFormValues,
			onSuccess?: () => void,
		) => updateMutation.mutate({ id, values }, { onSuccess }),
		setAvailability: (id: string, isAvailable: boolean) =>
			availabilityMutation.mutate({ id, isAvailable }),
		deleteVehicle: (id: string, onSuccess?: () => void) =>
			deleteMutation.mutate(id, { onSuccess }),
	}
}
