'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import {
	getModelBrandId,
	type AdminBrand,
	type AdminModel,
} from '@/src/types/adminCatalog'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'

export interface ModelFormValues {
	name: string
	brand: string
}

interface VehicleModelRef {
	model?: { _id: string } | null
}

const QUERY_KEY = ['admin', 'models']

export function useAdminModels() {
	const queryClient = useQueryClient()

	const {
		data: models = [],
		isLoading,
		error,
	} = useQuery<AdminModel[]>({
		queryKey: QUERY_KEY,
		queryFn: async () => (await api.get('/models')).data.data,
	})

	const { data: brands = [] } = useQuery<AdminBrand[]>({
		queryKey: ['admin', 'brands'],
		queryFn: async () => (await api.get('/brands')).data.data,
	})

	const { data: vehicles = [] } = useQuery<VehicleModelRef[]>({
		queryKey: ['admin', 'vehicles'],
		queryFn: async () => (await api.get('/vehicles')).data.data,
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const brandNames = useMemo(
		() => new Map(brands.map(brand => [brand._id, brand.name])),
		[brands],
	)

	const vehicleCounts = useMemo(() => {
		const counts = new Map<string, number>()
		vehicles.forEach(vehicle => {
			const id = vehicle.model?._id
			if (id) counts.set(id, (counts.get(id) ?? 0) + 1)
		})
		return counts
	}, [vehicles])

	const getBrandName = (model: AdminModel) =>
		brandNames.get(getModelBrandId(model)) ?? ''

	const brandOptions = useMemo(
		() =>
			brands
				.map(brand => ({ label: brand.name, value: brand._id }))
				.sort((a, b) => a.label.localeCompare(b.label)),
		[brands],
	)

	const table = useAdminTable<AdminModel>({
		items: models,
		sorters: {
			model: model => model.name,
			brand: model => brandNames.get(getModelBrandId(model)),
			vehicles: model => vehicleCounts.get(model._id) ?? 0,
			created: model => new Date(model.createdAt),
		},
		getSearchText: model =>
			`${model._id} ${model.name} ${brandNames.get(getModelBrandId(model)) ?? ''}`,
		filters: {
			brand: (model, value) => getModelBrandId(model) === value,
		},
	})

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: ['admin'] })

	const createMutation = useMutation({
		mutationFn: async (values: ModelFormValues) =>
			(await api.post('/models', values)).data.data,
		onSuccess: () => {
			toast.success('Model created')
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
			values: ModelFormValues
		}) => (await api.patch(`/models/${id}`, values)).data.data,
		onSuccess: () => {
			toast.success('Model updated')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const deleteMutation = useMutation({
		mutationFn: async (id: string) => (await api.delete(`/models/${id}`)).data,
		onSuccess: () => {
			toast.success('Model deleted')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	return {
		models: table.rows,
		allModels: models,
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
		brandOptions,
		getBrandName,
		getVehicleCount: (modelId: string) => vehicleCounts.get(modelId) ?? 0,
		isLoading,
		isSaving: createMutation.isPending || updateMutation.isPending,
		isDeleting: deleteMutation.isPending,
		createModel: (values: ModelFormValues, onSuccess?: () => void) =>
			createMutation.mutate(values, { onSuccess }),
		updateModel: (
			id: string,
			values: ModelFormValues,
			onSuccess?: () => void,
		) => updateMutation.mutate({ id, values }, { onSuccess }),
		deleteModel: (id: string, onSuccess?: () => void) =>
			deleteMutation.mutate(id, { onSuccess }),
	}
}
