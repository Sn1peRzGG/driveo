export const formatDateToEuropean = (
	dateInput?: string | Date | null,
): string => {
	if (!dateInput) return ''

	const dateStr =
		dateInput instanceof Date ? dateInput.toISOString() : dateInput

	if (/^\d{2}\.\d{2}\.\d{4}$/.test(dateStr)) return dateStr

	const cleanDate = dateStr.split('T')[0]
	const parts = cleanDate.split('-')
	if (parts.length === 3) {
		const [year, month, day] = parts
		return `${day}.${month}.${year}`
	}
	return dateStr
}

export const parseEuropeanToISO = (dateStr?: string | null): string => {
	if (!dateStr) return ''

	const parts = dateStr.split('.')
	if (parts.length !== 3) return ''

	const [day, month, year] = parts
	const parsed = new Date(`${year}-${month}-${day}T00:00:00.000Z`)

	return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString()
}

export const validateBirthDate = (
	dateStr: string,
	minAge: number = 18,
): string => {
	if (!dateStr) return 'Birth date is required'

	const regex = /^(\d{2})\.(\d{2})\.(\d{4})$/
	const match = dateStr.match(regex)

	if (!match) {
		return 'Invalid date format (DD.MM.YYYY)'
	}

	const day = parseInt(match[1], 10)
	const month = parseInt(match[2], 10)
	const year = parseInt(match[3], 10)

	if (
		month < 1 ||
		month > 12 ||
		day < 1 ||
		day > 31 ||
		year < 1900 ||
		year > new Date().getFullYear()
	) {
		return 'Invalid date values'
	}

	const parsed = new Date(year, month - 1, day)
	if (
		parsed.getFullYear() !== year ||
		parsed.getMonth() !== month - 1 ||
		parsed.getDate() !== day
	) {
		return 'Invalid calendar date'
	}

	const today = new Date()
	let age = today.getFullYear() - parsed.getFullYear()
	const monthDiff = today.getMonth() - parsed.getMonth()

	if (
		monthDiff < 0 ||
		(monthDiff === 0 && today.getDate() < parsed.getDate())
	) {
		age--
	}

	if (age < minAge) return `You must be at least ${minAge} years old`
	return ''
}
