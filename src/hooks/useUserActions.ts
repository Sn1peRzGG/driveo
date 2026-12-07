'use client'

import { useUser } from '@/src/hooks/useUser'
import { User } from '@/src/types/user'
import { Vehicle } from '@/src/types/vehicle'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import toast from 'react-hot-toast'
import api from '../lib/api'
import { getApiError } from '../lib/errorHandler'

type LoadingState = Record<string, 'saved' | 'booking' | 'cancel' | 'checkout'>

export interface CreateBookingPayload {
	vehicleId: string
	startDate: string
	endDate: string
	pickupCity: string
	returnCity: string
	phoneNumber: string
}

export function useUserActions() {
	const queryClient = useQueryClient()

	const { data: user, isLoading } = useUser() as {
		data: User
		isLoading: boolean
	}

	const { data: savedVehicles = [], isLoading: isLoadingSaved } = useQuery<
		Vehicle[]
	>({
		queryKey: ['saved-vehicles'],
		queryFn: async () => {
			const { data } = await api.get('/users/saved/me')
			return data.data ?? data
		},
		enabled: !!user,
	})

	const [loadingStates, setLoadingStates] = useState<LoadingState>({})

	const toggleSavedMutation = useMutation({
		mutationFn: async (vehicleId: string) => {
			const { data } = await api.post(`/users/saved/${vehicleId}`)
			return data.data ?? data
		},
		onSuccess: updatedList => {
			if (Array.isArray(updatedList)) {
				queryClient.setQueryData(['saved-vehicles'], updatedList)
			} else {
				queryClient.invalidateQueries({ queryKey: ['saved-vehicles'] })
			}
		},
	})

	const createBookingMutation = useMutation({
		mutationFn: async (bookingData: CreateBookingPayload) => {
			const { data } = await api.post('/bookings', bookingData)
			return data.data
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['user-bookings'] })
			queryClient.invalidateQueries({ queryKey: ['user-me'] })
		},
	})

	const cancelBookingMutation = useMutation({
		mutationFn: async (bookingId: string) => {
			const { data } = await api.patch(`/bookings/${bookingId}/cancel`)
			return data.data
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['user-bookings'] })
		},
	})

	const setLoading = useCallback(
		(id: string, state: LoadingState[string] | null) => {
			setLoadingStates(prev => {
				if (prev[id] === state) return prev
				const next = { ...prev }
				if (state) next[id] = state
				else delete next[id]
				return next
			})
		},
		[],
	)

	const isInSaved = useCallback(
		(vehicleId: string) =>
			Array.isArray(savedVehicles) &&
			savedVehicles.some(item => {
				if (typeof item === 'string') return item === vehicleId
				return String(item?._id) === vehicleId
			}),
		[savedVehicles],
	)

	const toggleSaved = useCallback(
		(vehicleId: string) => {
			if (!user) return toast.error('Please login')

			const key = vehicleId
			setLoading(key, 'saved')

			const isItemSaved = isInSaved(vehicleId)

			toggleSavedMutation.mutate(vehicleId, {
				onSettled: () => setLoading(key, null),
				onSuccess: () =>
					toast.success(
						isItemSaved
							? 'Removed from saved vehicles'
							: 'Added to saved vehicles',
					),
				onError: (error: unknown) => {
					toast.error(getApiError(error))
				},
			})
		},
		[user, isInSaved, toggleSavedMutation, setLoading],
	)

	const createBooking = useCallback(
		async (bookingData: CreateBookingPayload) => {
			if (!user) return toast.error('Please login')

			const key = 'checkout_process'
			setLoading(key, 'booking')

			return new Promise((resolve, reject) => {
				createBookingMutation.mutate(bookingData, {
					onSettled: () => setLoading(key, null),
					onSuccess: data => {
						toast.success('Booking placed successfully!')
						resolve(data)
					},
					onError: (error: unknown) => {
						toast.error(getApiError(error))
						reject(error)
					},
				})
			})
		},
		[user, createBookingMutation, setLoading],
	)

	const cancelBooking = useCallback(
		async (bookingId: string) => {
			if (!user) return toast.error('Please login')

			setLoading(bookingId, 'cancel')

			return new Promise((resolve, reject) => {
				cancelBookingMutation.mutate(bookingId, {
					onSettled: () => setLoading(bookingId, null),
					onSuccess: data => {
						toast.success('Booking cancelled successfully')
						resolve(data)
					},
					onError: (error: unknown) => {
						toast.error(getApiError(error))
						reject(error)
					},
				})
			})
		},
		[user, cancelBookingMutation, setLoading],
	)

	return {
		user,
		savedVehicles,
		isLoading,
		isLoadingSaved,
		loadingStates,
		isInSaved,
		toggleSaved,
		createBooking,
		cancelBooking,
	}
}
