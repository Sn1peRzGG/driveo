'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import {
	assignableRoles,
	canDeleteUser,
	canEditUser,
} from '@/src/lib/adminAccess'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import type { UserRole } from '@/src/types/user'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'

export interface AdminUser {
	_id: string
	email: string
	firstName: string
	lastName: string
	birthDate: string
	phoneNumber: string
	city: string
	role: UserRole
	avatarUrl: string
	savedCount?: number
	createdAt: string
}

export interface UserFormValues {
	firstName: string
	lastName: string
	email: string
	birthDate: string
	phoneNumber: string
	city: string
	imageFile: File | null
}

interface CurrentUser {
	_id: string
	role: string
}

export const USER_ROLES: UserRole[] = [
	'OWNER',
	'SYSADMIN',
	'FLEET_ADMIN',
	'ADMIN',
	'USER',
]

const USER_ROLE_ORDER: UserRole[] = [
	'USER',
	'ADMIN',
	'FLEET_ADMIN',
	'SYSADMIN',
	'OWNER',
]

export const getUserFullName = (user: AdminUser) =>
	`${user.firstName} ${user.lastName}`.trim()

const QUERY_KEY = ['admin', 'users']

const buildUserFormData = (values: UserFormValues) => {
	const formData = new FormData()
	formData.append('firstName', values.firstName)
	formData.append('lastName', values.lastName)
	formData.append('email', values.email)
	formData.append('birthDate', values.birthDate)
	formData.append('phoneNumber', values.phoneNumber)
	formData.append('city', values.city)
	if (values.imageFile) formData.append('file', values.imageFile)
	return formData
}

export function useAdminUsers(currentUser?: CurrentUser | null) {
	const queryClient = useQueryClient()

	const {
		data: users = [],
		isLoading,
		error,
	} = useQuery<AdminUser[]>({
		queryKey: QUERY_KEY,
		queryFn: async () => (await api.get('/users')).data.data,
		select: data =>
			[...data].sort(
				(a, b) =>
					new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
			),
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const table = useAdminTable<AdminUser>({
		items: users,
		sorters: {
			user: user => getUserFullName(user),
			phone: user => user.phoneNumber,
			city: user => user.city,
			role: user => USER_ROLE_ORDER.indexOf(user.role),
			registered: user => new Date(user.createdAt),
		},
		getSearchText: user =>
			[
				user._id,
				getUserFullName(user),
				user.email,
				user.phoneNumber,
				user.city,
			].join(' '),
		filters: {
			role: (user, value) => user.role === value,
		},
	})

	const roleCounts = useMemo(
		() =>
			users.reduce<Record<string, number>>(
				(acc, user) => {
					acc[user.role] = (acc[user.role] || 0) + 1
					return acc
				},
				{ ALL: users.length },
			),
		[users],
	)

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: QUERY_KEY })

	const updateMutation = useMutation({
		mutationFn: async ({
			id,
			values,
		}: {
			id: string
			values: UserFormValues
		}) =>
			(
				await api.patch(`/users/${id}`, buildUserFormData(values), {
					headers: { 'Content-Type': 'multipart/form-data' },
				})
			).data.data,
		onSuccess: () => {
			toast.success('User updated')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const roleMutation = useMutation({
		mutationFn: async ({ id, role }: { id: string; role: UserRole }) =>
			(await api.patch(`/users/${id}`, { role })).data.data,
		onSuccess: () => {
			toast.success('Role updated')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const deleteMutation = useMutation({
		mutationFn: async (id: string) => (await api.delete(`/users/${id}`)).data,
		onSuccess: () => {
			toast.success('User deleted')
			invalidate()
		},
		onError: err => toast.error(getApiError(err)),
	})

	const permissions = {
		canEdit: (target: AdminUser) => canEditUser(currentUser?.role, target.role),
		canDelete: (target: AdminUser) =>
			!!currentUser && canDeleteUser(currentUser, target),
		getRoleOptions: (target: AdminUser) =>
			assignableRoles(currentUser?.role, target.role),
		isSelf: (target: AdminUser) => currentUser?._id === target._id,
	}

	return {
		users: table.rows,
		allUsers: users,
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
		roleCounts,
		permissions,
		isLoading,
		isUpdating: updateMutation.isPending,
		isChangingRole: roleMutation.isPending,
		isDeleting: deleteMutation.isPending,
		updateUser: (id: string, values: UserFormValues, onSuccess?: () => void) =>
			updateMutation.mutate({ id, values }, { onSuccess }),
		changeRole: (id: string, role: UserRole, onSuccess?: () => void) =>
			roleMutation.mutate({ id, role }, { onSuccess }),
		deleteUser: (id: string, onSuccess?: () => void) =>
			deleteMutation.mutate(id, { onSuccess }),
	}
}
