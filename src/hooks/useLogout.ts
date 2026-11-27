'use client'

import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export function useLogout() {
	const router = useRouter()
	const queryClient = useQueryClient()

	const logout = async () => {
		try {
			await api.post('/auth/logout')

			localStorage.removeItem('isLoggedIn')
			queryClient.clear()

			toast.success('Logged out')

			router.push('/login')
			router.refresh()
		} catch (error: unknown) {
			localStorage.removeItem('isLoggedIn')
			queryClient.clear()

			toast.error(getApiError(error))

			router.push('/login')
		}
	}

	return { logout }
}
