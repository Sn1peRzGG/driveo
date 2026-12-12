'use client'

import { useAdminTable } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import type { BookingStatus } from '@/src/types/booking'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'

interface Reference {
	_id: string
	name?: string
}

interface BookingUser {
	_id: string
	firstName?: string
	lastName?: string
	name?: string
	email?: string
	phoneNumber?: string
}

export interface AdminBooking {
	_id: string
	user: BookingUser | string | null
	vehicle: {
		_id: string
		year?: number
		pricePerDay?: number
		brand?: Reference
		model?: Reference
		category?: Reference
	} | null
	startDate: string
	endDate: string
	pickupCity: Reference | null
	returnCity: Reference | null
	totalPrice: number
	oneWayFee: number
	promoCode?: { _id: string; code?: string; discountPercentage?: number } | null
	discountAmount: number
	cancellationFee: number
	cancellationFeePaid: boolean
	status: BookingStatus
	phoneNumber: string
	createdAt: string
}

export const BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
	PENDING: ['CONFIRMED', 'CANCELLED'],
	CONFIRMED: ['ACTIVE', 'CANCELLED'],
	ACTIVE: ['COMPLETED'],
	COMPLETED: [],
	CANCELLED: [],
}

export const BOOKING_STATUSES = Object.keys(
	BOOKING_TRANSITIONS,
) as BookingStatus[]

export const getBookingUser = (booking: AdminBooking) =>
	booking.user && typeof booking.user === 'object' ? booking.user : null

export const getBookingCustomerName = (booking: AdminBooking) => {
	const user = getBookingUser(booking)
	if (!user) return 'Deleted user'
	const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ')
	return fullName || user.name || user.email || 'Unknown user'
}

export const getBookingVehicleName = (booking: AdminBooking) => {
	const vehicle = booking.vehicle
	if (!vehicle) return 'Unknown vehicle'
	return (
		[vehicle.brand?.name, vehicle.model?.name, vehicle.year]
			.filter(Boolean)
			.join(' ') || 'Unknown vehicle'
	)
}

const QUERY_KEY = ['admin', 'bookings']

export function useAdminBookings() {
	const queryClient = useQueryClient()

	const {
		data: bookings = [],
		isLoading,
		error,
	} = useQuery<AdminBooking[]>({
		queryKey: QUERY_KEY,
		queryFn: async () => (await api.get('/bookings')).data.data,
	})

	useEffect(() => {
		if (error) toast.error(getApiError(error))
	}, [error])

	const table = useAdminTable<AdminBooking>({
		items: bookings,
		sorters: {
			created: booking => new Date(booking.createdAt),
			customer: booking => getBookingCustomerName(booking),
			vehicle: booking => getBookingVehicleName(booking),
			period: booking => new Date(booking.startDate),
			route: booking => booking.pickupCity?.name,
			total: booking => booking.totalPrice,
			status: booking => BOOKING_STATUSES.indexOf(booking.status),
		},
		getSearchText: booking => {
			const user = getBookingUser(booking)
			return [
				booking._id,
				getBookingCustomerName(booking),
				user?.email,
				user?.phoneNumber,
				booking.phoneNumber,
				getBookingVehicleName(booking),
				booking.promoCode?.code,
			]
				.filter(Boolean)
				.join(' ')
		},
		filters: {
			status: (booking, value) => booking.status === value,
			city: (booking, value) =>
				booking.pickupCity?._id === value || booking.returnCity?._id === value,
		},
	})

	const statusCounts = useMemo(
		() =>
			bookings.reduce<Record<string, number>>(
				(acc, booking) => {
					acc[booking.status] = (acc[booking.status] || 0) + 1
					return acc
				},
				{ ALL: bookings.length },
			),
		[bookings],
	)

	const cityOptions = useMemo(() => {
		const cities = new Map<string, string>()
		bookings.forEach(booking =>
			[booking.pickupCity, booking.returnCity].forEach(city => {
				if (city) cities.set(city._id, city.name || city._id)
			}),
		)
		return Array.from(cities, ([value, label]) => ({ value, label })).sort(
			(a, b) => a.label.localeCompare(b.label),
		)
	}, [bookings])

	const statusMutation = useMutation({
		mutationFn: async ({ id, status }: { id: string; status: BookingStatus }) =>
			(await api.patch(`/bookings/${id}/status`, { status })).data.data,
		onSuccess: () => {
			toast.success('Booking status updated')
			queryClient.invalidateQueries({ queryKey: QUERY_KEY })
		},
		onError: err => toast.error(getApiError(err)),
	})

	const deleteMutation = useMutation({
		mutationFn: async (id: string) =>
			(await api.delete(`/bookings/${id}`)).data,
		onSuccess: () => {
			toast.success('Booking deleted')
			queryClient.invalidateQueries({ queryKey: QUERY_KEY })
		},
		onError: err => toast.error(getApiError(err)),
	})

	return {
		bookings: table.rows,
		allBookings: bookings,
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
		cityOptions,
		isLoading,
		isUpdating: statusMutation.isPending,
		isDeleting: deleteMutation.isPending,
		updateStatus: (id: string, status: BookingStatus, onSuccess?: () => void) =>
			statusMutation.mutate({ id, status }, { onSuccess }),
		deleteBooking: (id: string, onSuccess?: () => void) =>
			deleteMutation.mutate(id, { onSuccess }),
	}
}
