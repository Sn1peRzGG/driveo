import type { AdminBooking } from '@/src/hooks/admin/useAdminBookings'
import type { AdminCategory } from '@/src/hooks/admin/useAdminCategories'
import type { AdminUser } from '@/src/hooks/admin/useAdminUsers'
import type { AdminVehicle } from '@/src/hooks/admin/useAdminVehicles'

const DAY_MS = 24 * 60 * 60 * 1000
const TIME_ZONE = 'Europe/Berlin'
const REVENUE_STATUSES = ['CONFIRMED', 'ACTIVE', 'COMPLETED']
const UPCOMING_DAYS = 7
const LIST_LIMIT = 6

export interface SeriesPoint {
	label: string
	value: number
}

export interface Trend {
	percent: number | null
	direction: 'up' | 'down' | 'flat'
}

export interface ScheduleItem {
	booking: AdminBooking
	dateKey: string
	daysFromToday: number
}

interface DashboardInput {
	bookings: AdminBooking[]
	users: AdminUser[]
	vehicles: AdminVehicle[]
	categories: AdminCategory[]
	revenueDays: number
}

const startOfDay = (date: Date) => {
	const copy = new Date(date)
	copy.setHours(0, 0, 0, 0)
	return copy
}

const formatShortDate = (date: Date) =>
	`${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.`

const toDayKey = (iso: string) => iso.slice(0, 10)

const keyToTime = (key: string) => Date.parse(`${key}T00:00:00Z`)

const addDaysToKey = (key: string, days: number) =>
	new Date(keyToTime(key) + days * DAY_MS).toISOString().slice(0, 10)

const getLastRentalKey = (booking: AdminBooking) =>
	new Date(new Date(booking.endDate).getTime() - DAY_MS)
		.toISOString()
		.slice(0, 10)

const sum = (points: SeriesPoint[]) =>
	points.reduce((total, point) => total + point.value, 0)

function buildPeriodSeries<T>(
	items: T[],
	days: number,
	getDate: (item: T) => string,
	getValue: (item: T) => number,
) {
	const total = days * 2
	const start = startOfDay(new Date()).getTime() - (total - 1) * DAY_MS
	const buckets = Array.from({ length: total }, (_, index) => ({
		date: new Date(start + index * DAY_MS),
		value: 0,
	}))

	items.forEach(item => {
		const day = startOfDay(new Date(getDate(item))).getTime()
		const index = Math.round((day - start) / DAY_MS)
		if (index >= 0 && index < total) buckets[index].value += getValue(item)
	})

	const points = buckets.map(bucket => ({
		label: formatShortDate(bucket.date),
		value: bucket.value,
	}))

	return {
		current: points.slice(days),
		previousTotal: sum(points.slice(0, days)),
	}
}

function computeTrend(current: number, previous: number): Trend {
	if (previous === 0) {
		return { percent: null, direction: current > 0 ? 'up' : 'flat' }
	}
	const percent = ((current - previous) / previous) * 100
	if (Math.abs(percent) < 0.05) return { percent: 0, direction: 'flat' }
	return { percent, direction: percent > 0 ? 'up' : 'down' }
}

export function timeAgo(iso: string) {
	const minutes = Math.max(
		0,
		Math.round((Date.now() - new Date(iso).getTime()) / 60000),
	)
	if (minutes < 1) return 'just now'
	if (minutes < 60) return `${minutes} min ago`
	const hours = Math.round(minutes / 60)
	if (hours < 24) return `${hours} h ago`
	return `${Math.round(hours / 24)} d ago`
}

export function buildDashboardStats({
	bookings,
	users,
	vehicles,
	categories,
	revenueDays,
}: DashboardInput) {
	const revenueBookings = bookings.filter(booking =>
		REVENUE_STATUSES.includes(booking.status),
	)

	const revenueRange = buildPeriodSeries(
		revenueBookings,
		revenueDays,
		booking => booking.createdAt,
		booking => booking.totalPrice || 0,
	)

	const revenueMonth = buildPeriodSeries(
		revenueBookings,
		30,
		booking => booking.createdAt,
		booking => booking.totalPrice || 0,
	)
	const bookingsMonth = buildPeriodSeries(
		bookings,
		30,
		booking => booking.createdAt,
		() => 1,
	)
	const usersMonth = buildPeriodSeries(
		users,
		30,
		user => user.createdAt,
		() => 1,
	)

	const statusCounts = bookings.reduce<Record<string, number>>(
		(acc, booking) => {
			acc[booking.status] = (acc[booking.status] || 0) + 1
			return acc
		},
		{},
	)

	const activeRentals = statusCounts.ACTIVE || 0
	const availableVehicles = vehicles.filter(
		vehicle => vehicle.isAvailable,
	).length
	const onRoad = Math.min(activeRentals, availableVehicles)

	const topCategories = categories
		.map(category => ({
			_id: category._id,
			name: category.name,
			count: vehicles.filter(vehicle => vehicle.category?._id === category._id)
				.length,
		}))
		.sort((a, b) => b.count - a.count)
		.slice(0, 5)

	const todayKey = new Intl.DateTimeFormat('en-CA', {
		timeZone: TIME_ZONE,
	}).format(new Date())
	const horizonKey = addDaysToKey(todayKey, UPCOMING_DAYS)
	const daysFromToday = (key: string) =>
		Math.round((keyToTime(key) - keyToTime(todayKey)) / DAY_MS)

	const pickups: ScheduleItem[] = bookings
		.filter(booking => booking.status === 'CONFIRMED')
		.map(booking => ({ booking, dateKey: toDayKey(booking.startDate) }))
		.filter(item => item.dateKey >= todayKey && item.dateKey <= horizonKey)
		.sort((a, b) => a.dateKey.localeCompare(b.dateKey))
		.map(item => ({ ...item, daysFromToday: daysFromToday(item.dateKey) }))

	const returns: ScheduleItem[] = bookings
		.filter(booking => booking.status === 'ACTIVE')
		.map(booking => ({ booking, dateKey: getLastRentalKey(booking) }))
		.filter(item => item.dateKey <= horizonKey)
		.sort((a, b) => a.dateKey.localeCompare(b.dateKey))
		.map(item => ({ ...item, daysFromToday: daysFromToday(item.dateKey) }))

	return {
		revenue: {
			series: revenueRange.current,
			total: sum(revenueRange.current),
			trend: computeTrend(
				sum(revenueRange.current),
				revenueRange.previousTotal,
			),
		},
		revenueMonth: {
			series: revenueMonth.current,
			total: sum(revenueMonth.current),
			trend: computeTrend(
				sum(revenueMonth.current),
				revenueMonth.previousTotal,
			),
		},
		bookingsMonth: {
			series: bookingsMonth.current,
			total: sum(bookingsMonth.current),
			trend: computeTrend(
				sum(bookingsMonth.current),
				bookingsMonth.previousTotal,
			),
		},
		usersMonth: {
			series: usersMonth.current,
			total: sum(usersMonth.current),
			trend: computeTrend(sum(usersMonth.current), usersMonth.previousTotal),
		},
		statusCounts,
		pending: statusCounts.PENDING || 0,
		activeRentals,
		fleet: {
			total: vehicles.length,
			available: availableVehicles,
			unavailable: vehicles.length - availableVehicles,
			onRoad,
		},
		topCategories,
		pickups: pickups.slice(0, LIST_LIMIT),
		returns: returns.slice(0, LIST_LIMIT),
		pickupsToday: pickups.filter(item => item.daysFromToday === 0).length,
		returnsToday: returns.filter(item => item.daysFromToday === 0).length,
		overdueReturns: returns.filter(item => item.daysFromToday < 0).length,
	}
}
