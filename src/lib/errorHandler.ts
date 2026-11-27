import { AxiosError } from 'axios'

interface ApiErrorResponse {
	message: string | string[]
	errors?: Record<string, string[]>
	statusCode?: number
}

export function extractErrorMessage(
	error: unknown,
	defaultMessage = 'An unexpected error occurred',
): string {
	if (!error) return defaultMessage

	if (error instanceof AxiosError) {
		const responseData = error.response?.data as ApiErrorResponse | undefined

		if (responseData) {
			if (responseData.errors && typeof responseData.errors === 'object') {
				const firstKey = Object.keys(responseData.errors)[0]
				if (firstKey && responseData.errors[firstKey].length > 0) {
					return responseData.errors[firstKey][0]
				}
			}

			if (typeof responseData.message === 'string') {
				return responseData.message
			}
			if (
				Array.isArray(responseData.message) &&
				responseData.message.length > 0
			) {
				return responseData.message[0]
			}
		}

		if (error.message) {
			return error.message
		}
	}

	if (error instanceof Error) {
		return error.message
	}

	return defaultMessage
}

export function getApiError(error: unknown): string {
	return extractErrorMessage(error)
}
