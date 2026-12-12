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

interface VehicleBrandRef {
	brand?: { _id: string } | null
}

const QUERY_KEY = ['admin', 'brands']

export function useAdminBrands() {
	const queryClient = useQueryClient()

	const {
		data: brands = [],
		isLoading,
		error,
	} = useQuery<AdminBrand[]>({
		queryKey: QUERY_KEY,
		queryFn: async () => (await api.get('/brands')).data.data,
	})

	const { data: models = [] } = useQuery<AdminModel[]>({
		queryKey: ['admin', 'models'],
		queryFn: async () => (await api.get('/models')).data.data,
	})

	const { data: vehicles = [] } = useQuery<VehicleBrandRef[]>({
		queryKey: ['admin', 'vehicles'],
		queryFn: async () => (await api.get('/vehicles')).data.data,
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const stats = useMemo(() => {
		const result = new Map<string, { models: number; vehicles: number }>()
		const entry = (id: string) => {
			if (!result.has(id)) result.set(id, { models: 0, vehicles: 0 })
			return result.get(id)!
		}
		models.forEach(model => {
			const id = getModelBrandId(model)
			if (id) entry(id).models += 1
		})
		vehicles.forEach(vehicle => {
			if (vehicle.brand?._id) entry(vehicle.brand._id).vehicles += 1
		})
		return result
	}, [models, vehicles])

	const table = useAdminTable<AdminBrand>({
		items: brands,
		sorters: {
			brand: brand => brand.name,
			models: brand => stats.get(brand._id)?.models ?? 0,
			vehicles: brand => stats.get(brand._id)?.vehicles ?? 0,
			created: brand => new Date(brand.createdAt),
		},
		getSearchText: brand => `${brand._id} ${brand.name}`,
	})

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: ['admin'] })

	const createMutation = useMutation({
		mutationFn: async (name: string) =>
			(await api.post('/brands', { name })).data.data,
		onSuccess: () => {
			toast.success('Brand created')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const updateMutation = useMutation({
		mutationFn: async ({ id, name }: { id: string; name: string }) =>
			(await api.patch(`/brands/${id}`, { name })).data.data,
		onSuccess: () => {
			toast.success('Brand updated')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const deleteMutation = useMutation({
		mutationFn: async (id: string) => (await api.delete(`/brands/${id}`)).data,
		onSuccess: () => {
			toast.success('Brand deleted')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	return {
		brands: table.rows,
		allBrands: brands,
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
		getStats: (brandId: string) =>
			stats.get(brandId) ?? { models: 0, vehicles: 0 },
		isLoading,
		isSaving: createMutation.isPending || updateMutation.isPending,
		isDeleting: deleteMutation.isPending,
		createBrand: (name: string, onSuccess?: () => void) =>
			createMutation.mutate(name, { onSuccess }),
		updateBrand: (id: string, name: string, onSuccess?: () => void) =>
			updateMutation.mutate({ id, name }, { onSuccess }),
		deleteBrand: (id: string, onSuccess?: () => void) =>
			deleteMutation.mutate(id, { onSuccess }),
	}
}
