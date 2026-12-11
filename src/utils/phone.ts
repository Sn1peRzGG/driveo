export const PHONE_E164_REGEX = /^\+[1-9]\d{9,14}$/

export function normalizePhoneNumber(raw: string): string {
	if (!raw) return ''

	const cleaned = raw.trim().replace(/[^\d+]/g, '')
	if (!cleaned) return ''

	if (cleaned.startsWith('+')) {
		return '+' + cleaned.slice(1).replace(/\D/g, '')
	}

	const digitsOnly = cleaned.replace(/\D/g, '').replace(/^0+/, '')
	return digitsOnly ? `+${digitsOnly}` : ''
}

export function isValidPhoneNumber(raw: string): boolean {
	const normalized = normalizePhoneNumber(raw)
	return PHONE_E164_REGEX.test(normalized)
}

export function getPhoneValidationError(
	raw: string,
	message = 'Invalid phone number. Enter 10 to 15 digits (with or without +).',
): string {
	if (!raw.trim()) {
		return 'Phone number is required'
	}
	return isValidPhoneNumber(raw) ? '' : message
}
