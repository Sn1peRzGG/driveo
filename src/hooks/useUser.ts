import { useQuery } from '@tanstack/react-query'
import api from '../lib/api'
import { User } from '../types/user'
import { AxiosError } from 'axios'

export function useUser() {
	const hasSession =
		typeof window !== 'undefined' &&
		localStorage.getItem('isLoggedIn') === 'true'

	return useQuery<User | null, AxiosError>({
		queryKey: ['user-me'],
		queryFn: async () => {
			try {
				const res = await api.get('/auth/me')
				return res.data.data
			} catch {
				if (typeof window !== 'undefined') {
					localStorage.removeItem('isLoggedIn')
				}
				return null
			}
		},
		enabled: hasSession,
		staleTime: 1000 * 60 * 5,
		retry: false,
	})
}
