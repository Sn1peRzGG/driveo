'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

export interface AdminContact {
	_id: string
	name: string
	email: string
	subject: string
	message: string
	createdAt: string
}

export function useAdminContacts() {
	const {
		data: contacts = [],
		isLoading,
		error,
		refetch,
		isFetching,
	} = useQuery<AdminContact[]>({
		queryKey: ['admin', 'contacts'],
		queryFn: async () => (await api.get('/contacts')).data.data,
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const table = useAdminTable<AdminContact>({
		items: contacts,
		sorters: {
			received: contact => new Date(contact.createdAt),
			from: contact => contact.name,
			subject: contact => contact.subject,
			message: contact => contact.message,
		},
		getSearchText: contact =>
			`${contact._id} ${contact.name} ${contact.email} ${contact.subject} ${contact.message}`,
	})

	return {
		contacts: table.rows,
		allContacts: contacts,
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
		isFetching,
		refresh: refetch,
	}
}
