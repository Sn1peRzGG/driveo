'use client'

import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import toast from 'react-hot-toast'

export interface CreateContactPayload {
	name: string
	email: string
	subject: string
	message: string
}

export function useCreateContact() {
	const queryClient = useQueryClient()

	const contactMutation = useMutation<
		any,
		AxiosError<any>,
		CreateContactPayload
	>({
		mutationFn: async contactData => {
			const { data } = await api.post('/contacts', contactData)
			return data.data ?? data
		},
		onSuccess: async () => {
			toast.success('Message sent successfully!')
			await queryClient.invalidateQueries({ queryKey: ['contacts'] })
		},
		onError: error => {
			toast.error(getApiError(error))
		},
	})

	return {
		sendMessage: contactMutation.mutate,
		sendMessageAsync: contactMutation.mutateAsync,
		isSending: contactMutation.isPending,
		error: contactMutation.error,
		isError: contactMutation.isError,
		reset: contactMutation.reset,
	}
}
