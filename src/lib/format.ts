const LOCALE = 'de-DE'
const TIME_ZONE = 'Europe/Berlin'
const MS_PER_DAY = 24 * 60 * 60 * 1000

const createDateTimeFormatter = (includeSeconds: boolean) =>
	new Intl.DateTimeFormat(LOCALE, {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		...(includeSeconds ? { second: '2-digit' } : {}),
		hour12: false,
		timeZone: TIME_ZONE,
	})

const utcDateFormatter = new Intl.DateTimeFormat(LOCALE, {
	day: '2-digit',
	month: '2-digit',
	year: 'numeric',
	timeZone: 'UTC',
})

const dateTimeFormatter = createDateTimeFormatter(false)
const dateTimeSecondsFormatter = createDateTimeFormatter(true)

const currencyFormatter = new Intl.NumberFormat(LOCALE, {
	style: 'currency',
	currency: 'USD',
})

const parseDate = (value?: string | Date | null): Date | null => {
	if (!value) return null
	const date = value instanceof Date ? value : new Date(value)
	return Number.isNaN(date.getTime()) ? null : date
}

const parseEuropeanDateParts = (
	dateStr?: string | null,
): { day: number; month: number; year: number } | null => {
	if (!dateStr) return null

	const match = dateStr.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/)
	if (!match) return null

	const day = Number(match[1])
	const month = Number(match[2])
	const year = Number(match[3])

	const check = new Date(Date.UTC(year, month - 1, day))
	if (
		check.getUTCFullYear() !== year ||
		check.getUTCMonth() !== month - 1 ||
		check.getUTCDate() !== day
	) {
		return null
	}

	return { day, month, year }
}

export const formatDate = (
	value?: string | Date | null,
	emptyFallback: string = '-',
): string => {
	const date = parseDate(value)
	return date ? utcDateFormatter.format(date) : emptyFallback
}

export const formatDateTime = (value?: string | Date | null): string => {
	const date = parseDate(value)
	return date ? dateTimeFormatter.format(date) : '-'
}

export const formatDateTimeSeconds = (value?: string | Date | null): string => {
	const date = parseDate(value)
	return date ? dateTimeSecondsFormatter.format(date) : '-'
}

export const formatCurrency = (value?: number | null): string =>
	currencyFormatter.format(value ?? 0)

export const getRentalDays = (
	startDate: string | Date,
	endDate: string | Date,
): number => {
	const start = parseDate(startDate)
	const end = parseDate(endDate)
	if (!start || !end) return 0
	return Math.round((end.getTime() - start.getTime()) / MS_PER_DAY)
}

export const getLastRentalDay = (endDate: string | Date): string => {
	const end = parseDate(endDate)
	if (!end) return ''
	return new Date(end.getTime() - MS_PER_DAY).toISOString()
}

export const parseEuropeanToISO = (dateStr?: string | null): string => {
	const parts = parseEuropeanDateParts(dateStr)
	if (!parts) return ''

	const { day, month, year } = parts
	return new Date(Date.UTC(year, month - 1, day)).toISOString()
}

export const validateBirthDate = (
	dateStr: string,
	minAge: number = 18,
): string => {
	if (!dateStr) return 'Birth date is required'

	const parts = parseEuropeanDateParts(dateStr)
	if (!parts) {
		return 'Invalid date format or calendar date (DD.MM.YYYY)'
	}

	const { day, month, year } = parts
	const currentYear = new Date().getUTCFullYear()
	if (year < 1900 || year > currentYear) {
		return 'Invalid date values'
	}

	const today = new Date()
	let age = today.getUTCFullYear() - year
	const monthDiff = today.getUTCMonth() - (month - 1)

	if (monthDiff < 0 || (monthDiff === 0 && today.getUTCDate() < day)) {
		age--
	}

	if (age < minAge) return `You must be at least ${minAge} years old`
	return ''
}
