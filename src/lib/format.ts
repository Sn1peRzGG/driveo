const LOCALE = 'de-DE'
const TIME_ZONE = 'Europe/Berlin'
const MS_PER_DAY = 24 * 60 * 60 * 1000

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
	day: '2-digit',
	month: '2-digit',
	year: 'numeric',
	timeZone: 'UTC',
})

const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
	day: '2-digit',
	month: '2-digit',
	year: 'numeric',
	hour: '2-digit',
	minute: '2-digit',
	hour12: false,
	timeZone: TIME_ZONE,
})

const currencyFormatter = new Intl.NumberFormat(LOCALE, {
	style: 'currency',
	currency: 'USD',
})

export const formatDate = (value?: string | null) =>
	value ? dateFormatter.format(new Date(value)) : '—'

export const formatDateTime = (value?: string | null) =>
	value ? dateTimeFormatter.format(new Date(value)) : '—'

export const formatCurrency = (value?: number | null) =>
	currencyFormatter.format(value ?? 0)

export const getRentalDays = (startDate: string, endDate: string) =>
	Math.round(
		(new Date(endDate).getTime() - new Date(startDate).getTime()) / MS_PER_DAY,
	)

export const getLastRentalDay = (endDate: string) =>
	new Date(new Date(endDate).getTime() - MS_PER_DAY).toISOString()

const dateTimeSecondsFormatter = new Intl.DateTimeFormat(LOCALE, {
	day: '2-digit',
	month: '2-digit',
	year: 'numeric',
	hour: '2-digit',
	minute: '2-digit',
	second: '2-digit',
	hour12: false,
	timeZone: TIME_ZONE,
})

export const formatDateTimeSeconds = (value?: string | null) =>
	value ? dateTimeSecondsFormatter.format(new Date(value)) : '—'

const toDateTimeInputValue = (value?: string | null) => {
	if (!value) return ''
	const date = new Date(value)
	const offsetMs = date.getTimezoneOffset() * 60 * 1000
	return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16)
}
