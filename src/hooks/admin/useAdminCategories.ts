'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

export interface AdminCategory {
	_id: string
	name: string
	imageUrl: string
	count: number
	createdAt: string
}

export interface CategoryFormValues {
	name: string
	imageFile: File | null
}

const QUERY_KEY = ['admin', 'categories']
const LOOKUP_KEY = ['admin', 'lookups', 'categories']

const buildCategoryFormData = (values: CategoryFormValues) => {
	const formData = new FormData()
	formData.append('name', values.name)
	if (values.imageFile) formData.append('file', values.imageFile)
	return formData
}

export function useAdminCategories() {
	const queryClient = useQueryClient()

	const {
		data: categories = [],
		isLoading,
		error,
	} = useQuery<AdminCategory[]>({
		queryKey: QUERY_KEY,
		queryFn: async () => (await api.get('/categories')).data.data,
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const table = useAdminTable<AdminCategory>({
		items: categories,
		sorters: {
			category: category => category.name,
			vehicles: category => category.count,
			created: category => new Date(category.createdAt),
		},
		getSearchText: category => `${category._id} ${category.name}`,
	})

	const invalidate = () => {
		queryClient.invalidateQueries({ queryKey: QUERY_KEY })
		queryClient.invalidateQueries({ queryKey: LOOKUP_KEY })
	}

	const createMutation = useMutation({
		mutationFn: async (values: CategoryFormValues) =>
			(
				await api.post('/categories', buildCategoryFormData(values), {
					headers: { 'Content-Type': 'multipart/form-data' },
				})
			).data.data,
		onSuccess: () => {
			toast.success('Category created')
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
			values: CategoryFormValues
		}) =>
			(
				await api.patch(`/categories/${id}`, buildCategoryFormData(values), {
					headers: { 'Content-Type': 'multipart/form-data' },
				})
			).data.data,
		onSuccess: () => {
			toast.success('Category updated')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const deleteMutation = useMutation({
		mutationFn: async (id: string) =>
			(await api.delete(`/categories/${id}`)).data,
		onSuccess: () => {
			toast.success('Category deleted')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	return {
		categories: table.rows,
		allCategories: categories,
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
		isLoading,
		isSaving: createMutation.isPending || updateMutation.isPending,
		isDeleting: deleteMutation.isPending,
		createCategory: (values: CategoryFormValues, onSuccess?: () => void) =>
			createMutation.mutate(values, { onSuccess }),
		updateCategory: (
			id: string,
			values: CategoryFormValues,
			onSuccess?: () => void,
		) => updateMutation.mutate({ id, values }, { onSuccess }),
		deleteCategory: (id: string, onSuccess?: () => void) =>
			deleteMutation.mutate(id, { onSuccess }),
	}
}
