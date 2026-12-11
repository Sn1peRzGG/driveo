'use client'

import { ROLE_CONFIG } from '@/constants/roleConfig'
import Loading from '@/src/app/loading'
import BookingStatusBadge from '@/src/components/ui/BookingStatusBadge'
import {
	getBookingCustomerName,
	getBookingVehicleName,
	useAdminBookings,
} from '@/src/hooks/admin/useAdminBookings'
import { useAdminCategories } from '@/src/hooks/admin/useAdminCategories'
import { useAdminContacts } from '@/src/hooks/admin/useAdminContacts'
import { useAdminUsers } from '@/src/hooks/admin/useAdminUsers'
import { useAdminVehicles } from '@/src/hooks/admin/useAdminVehicles'
import { useUser } from '@/src/hooks/useUser'
import {
	buildDashboardStats,
	timeAgo,
	type ScheduleItem,
} from '@/src/lib/dashboardStats'
import {
	formatCurrency,
	formatDate,
	getLastRentalDay,
	getRentalDays,
} from '@/src/lib/format'
import type { BookingStatus } from '@/src/types/booking'
import type { UserRole } from '@/src/types/user'
import {
	ArrowUpRight,
	CalendarCheck,
	CalendarClock,
	Car,
	DollarSign,
	Mail,
	PackageCheck,
	PackageOpen,
	Sparkles,
	TriangleAlert,
	Users,
} from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import DashboardCard from './_components/DashboardCard'
import FilterTabs from './_components/FilterTabs'
import KpiCard, { TrendBadge } from './_components/KpiCard'
import RevenueChart from './_components/RevenueChart'
import StatusDonut from './_components/StatusDonut'
import UserAvatar from './_components/UserAvatar'

type RevenueRange = '7' | '30' | '90'
type ScheduleTab = 'pickups' | 'returns'

const MONTHS = [
	'Jan',
	'Feb',
	'Mar',
	'Apr',
	'May',
	'Jun',
	'Jul',
	'Aug',
	'Sep',
	'Oct',
	'Nov',
	'Dec',
]

const REVENUE_TABS: { value: RevenueRange; label: string }[] = [
	{ value: '7', label: '7D' },
	{ value: '30', label: '30D' },
	{ value: '90', label: '90D' },
]

const getGreeting = () => {
	const hour = new Date().getHours()
	if (hour < 12) return 'Good morning'
	if (hour < 18) return 'Good afternoon'
	return 'Good evening'
}

const describeOffset = (days: number) => {
	if (days === 0) return 'Today'
	if (days === 1) return 'Tomorrow'
	if (days > 1) return `In ${days} days`
	return `${Math.abs(days)} d overdue`
}

function ScheduleRow({
	item,
	kind,
}: {
	item: ScheduleItem
	kind: ScheduleTab
}) {
	const { booking, dateKey, daysFromToday } = item
	const city = kind === 'pickups' ? booking.pickupCity : booking.returnCity

	return (
		<li className='flex items-center gap-3.5 px-5 py-3 transition-colors hover:bg-ui-hover/50 sm:px-6'>
			<div className='flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-border-main bg-main-bg'>
				<span className='font-mono text-base font-bold leading-none text-text-main'>
					{dateKey.slice(8, 10)}
				</span>
				<span className='mt-1 text-[10px] font-semibold uppercase leading-none text-text-muted'>
					{MONTHS[Number(dateKey.slice(5, 7)) - 1]}
				</span>
			</div>
			<div className='min-w-0 flex-1'>
				<p className='truncate text-sm font-semibold text-text-main'>
					{getBookingCustomerName(booking)}
				</p>
				<p className='truncate text-xs text-text-muted'>
					{getBookingVehicleName(booking)}
				</p>
			</div>
			<div className='shrink-0 text-right'>
				<p
					className={`text-xs font-bold ${daysFromToday < 0 ? 'text-red-500' : daysFromToday === 0 ? 'text-primary' : 'text-text-main'}`}
				>
					{describeOffset(daysFromToday)}
				</p>
				<p className='mt-0.5 text-xs text-text-subtle'>{city?.name ?? '—'}</p>
			</div>
		</li>
	)
}

export default function AdminPage() {
	const [revenueRange, setRevenueRange] = useState<RevenueRange>('30')
	const [scheduleTab, setScheduleTab] = useState<ScheduleTab>('pickups')

	const { data: currentUser } = useUser()
	const { allBookings: bookings, isLoading: bookingsLoading } =
		useAdminBookings()
	const { allVehicles: vehicles, isLoading: vehiclesLoading } =
		useAdminVehicles()
	const { allCategories: categories, isLoading: categoriesLoading } =
		useAdminCategories()
	const { allUsers: users, isLoading: usersLoading } = useAdminUsers()
	const { allContacts: contacts } = useAdminContacts()

	const stats = useMemo(
		() =>
			buildDashboardStats({
				bookings,
				users,
				vehicles,
				categories,
				revenueDays: Number(revenueRange),
			}),
		[bookings, users, vehicles, categories, revenueRange],
	)

	if (bookingsLoading || vehiclesLoading || categoriesLoading || usersLoading) {
		return <Loading />
	}

	const recentBookings = [...bookings]
		.sort(
			(a, b) =>
				new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
		)
		.slice(0, 5)
	const recentUsers = users.slice(0, 5)
	const latestMessages = contacts.slice(0, 4)

	const { fleet } = stats
	const utilization =
		fleet.available > 0 ? Math.round((fleet.onRoad / fleet.available) * 100) : 0
	const idle = fleet.available - fleet.onRoad
	const schedule = scheduleTab === 'pickups' ? stats.pickups : stats.returns

	const toPercent = (value: number) =>
		fleet.total > 0 ? (value / fleet.total) * 100 : 0

	const today = new Intl.DateTimeFormat('en-GB', {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	}).format(new Date())

	const heroChips = [
		{
			icon: PackageOpen,
			value: stats.pickupsToday,
			label: 'confirmed pickups today',
		},
		{
			icon: PackageCheck,
			value: stats.returnsToday + stats.overdueReturns,
			label:
				stats.overdueReturns > 0
					? 'active returns due or overdue'
					: 'active returns due today',
		},
		{
			icon: CalendarClock,
			value: stats.pending,
			label: 'pending confirmation',
		},
	]

	return (
		<div className='min-h-screen space-y-6 bg-main-bg p-4 antialiased sm:p-6 lg:space-y-8 lg:p-8'>
			<section className='relative overflow-hidden rounded-3xl border border-border-main bg-card-bg p-6 sm:p-8'>
				<div className='pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl' />
				<div className='pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-accent/10 blur-3xl' />

				<div className='relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
					<div>
						<div className='mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary'>
							<Sparkles className='h-3.5 w-3.5' />
							<span>Fleet Command Center</span>
						</div>
						<h1 className='text-2xl font-bold tracking-tight text-text-main sm:text-3xl'>
							{getGreeting()}
							{currentUser?.firstName ? `, ${currentUser.firstName}` : ''}
						</h1>
						<p className='mt-1 text-sm text-text-muted'>{today}</p>

						<div className='mt-5 flex flex-wrap gap-2.5'>
							{heroChips.map(chip => {
								const Icon = chip.icon
								return (
									<div
										key={chip.label}
										className='inline-flex items-center gap-2.5 rounded-xl border border-border-main bg-main-bg/70 px-3.5 py-2 backdrop-blur'
									>
										<Icon className='h-4 w-4 text-primary' />
										<span className='font-mono text-sm font-bold text-text-main'>
											{chip.value}
										</span>
										<span className='text-xs text-text-muted'>
											{chip.label}
										</span>
									</div>
								)
							})}
						</div>
					</div>

					<div className='flex flex-wrap items-center gap-2.5'>
						<Link
							href='/admin/bookings'
							className='inline-flex items-center gap-1.5 rounded-xl border border-border-main bg-card-bg px-4 py-2.5 text-xs font-semibold text-text-main shadow-xs transition-all hover:border-border-strong/40 hover:bg-ui-hover'
						>
							Manage bookings
							<ArrowUpRight className='h-3.5 w-3.5 text-text-muted' />
						</Link>
						<Link
							href='/admin/vehicles'
							className='inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-primary/20 transition-all hover:bg-primary-hover'
						>
							Fleet inventory
							<ArrowUpRight className='h-3.5 w-3.5' />
						</Link>
					</div>
				</div>
			</section>

			{stats.pending > 0 && (
				<Link
					href='/admin/bookings?status=PENDING'
					className='group flex items-center gap-3.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-3.5 transition-colors hover:bg-amber-500/15'
				>
					<TriangleAlert className='h-5 w-5 shrink-0 text-amber-500' />
					<p className='flex-1 text-sm font-semibold text-text-main'>
						{stats.pending}{' '}
						{stats.pending === 1
							? 'pending booking is'
							: 'pending bookings are'}{' '}
						awaiting approval
					</p>
					<span className='inline-flex items-center gap-1 text-xs font-bold text-amber-500'>
						Review pending
						<ArrowUpRight className='h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5' />
					</span>
				</Link>
			)}

			<div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 lg:gap-5'>
				<KpiCard
					label='Booked revenue'
					value={formatCurrency(stats.revenueMonth.total)}
					icon={DollarSign}
					tone='emerald'
					subtext='Last 30 days · confirmed, active & completed'
					trend={stats.revenueMonth.trend}
					spark={stats.revenueMonth.series.map(point => point.value)}
				/>
				<KpiCard
					label='New bookings'
					value={stats.bookingsMonth.total}
					icon={CalendarCheck}
					tone='primary'
					subtext={`Last 30 days · ${bookings.length} all-time (all statuses)`}
					trend={stats.bookingsMonth.trend}
					spark={stats.bookingsMonth.series.map(point => point.value)}
				/>
				<KpiCard
					label='Active rentals'
					value={stats.activeRentals}
					icon={Car}
					tone='violet'
					subtext={`Currently active · ${utilization}% of available fleet`}
				/>
				<KpiCard
					label='New users'
					value={stats.usersMonth.total}
					icon={Users}
					tone='sky'
					subtext={`Last 30 days · ${users.length} total accounts`}
					trend={stats.usersMonth.trend}
					spark={stats.usersMonth.series.map(point => point.value)}
				/>
			</div>

			<div className='grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12'>
				<DashboardCard
					title='Revenue'
					subtitle='Confirmed, active, and completed bookings by creation date'
					className='xl:col-span-8'
					action={
						<FilterTabs
							tabs={REVENUE_TABS}
							active={revenueRange}
							onChange={setRevenueRange}
						/>
					}
				>
					<div className='flex flex-wrap items-baseline gap-3 px-5 pt-5 sm:px-6'>
						<p className='font-mono text-3xl font-bold tracking-tight text-text-main'>
							{formatCurrency(stats.revenue.total)}
						</p>
						<TrendBadge trend={stats.revenue.trend} />
						<span className='text-xs text-text-muted'>
							vs previous {revenueRange} days
						</span>
					</div>
					<RevenueChart
						series={stats.revenue.series}
						formatValue={formatCurrency}
					/>
				</DashboardCard>

				<DashboardCard
					title='Bookings by status'
					subtitle='All-time breakdown across all statuses'
					href='/admin/bookings'
					className='xl:col-span-4'
				>
					<StatusDonut counts={stats.statusCounts} />
				</DashboardCard>
			</div>

			<div className='grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12'>
				<DashboardCard
					title='Recent bookings'
					subtitle='Latest 5 bookings created (all statuses)'
					href='/admin/bookings'
					className='xl:col-span-7'
				>
					<div className='overflow-x-auto'>
						<table className='w-full border-collapse text-left'>
							<thead>
								<tr className='border-b border-border-main bg-main-bg/70 text-[11px] font-semibold uppercase tracking-wider text-text-muted'>
									<th className='py-3 pl-6 pr-3'>Customer</th>
									<th className='px-3 py-3'>Vehicle</th>
									<th className='px-3 py-3'>Period</th>
									<th className='px-3 py-3'>Amount</th>
									<th className='py-3 pl-3 pr-6 text-right'>Status</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-border-main/50 text-sm'>
								{recentBookings.map(booking => (
									<tr
										key={booking._id}
										className='transition-colors hover:bg-ui-hover/60'
									>
										<td className='py-3.5 pl-6 pr-3'>
											<p className='font-semibold text-text-main'>
												{getBookingCustomerName(booking)}
											</p>
											<p className='font-mono text-[11px] text-text-subtle'>
												#{booking._id.slice(-8).toUpperCase()}
											</p>
										</td>
										<td className='px-3 py-3.5 text-text-main'>
											{getBookingVehicleName(booking)}
										</td>
										<td className='whitespace-nowrap px-3 py-3.5'>
											<p className='text-text-main'>
												{formatDate(booking.startDate)} –{' '}
												{formatDate(getLastRentalDay(booking.endDate))}
											</p>
											<p className='text-xs text-text-subtle'>
												{getRentalDays(booking.startDate, booking.endDate)} days
											</p>
										</td>
										<td className='whitespace-nowrap px-3 py-3.5 font-mono font-bold text-text-main'>
											{formatCurrency(booking.totalPrice)}
										</td>
										<td className='py-3.5 pl-3 pr-6 text-right'>
											<BookingStatusBadge
												status={booking.status as BookingStatus}
											/>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					{recentBookings.length === 0 && (
						<div className='p-8 text-center text-xs text-text-muted'>
							No bookings recorded yet.
						</div>
					)}
				</DashboardCard>

				<DashboardCard
					title='Handover schedule'
					subtitle='Confirmed pickups & active returns due within 7 days'
					className='xl:col-span-5'
					action={
						<FilterTabs
							tabs={[
								{
									value: 'pickups',
									label: 'Confirmed pickups',
									count: stats.pickups.length,
								},
								{
									value: 'returns',
									label: 'Active returns',
									count: stats.returns.length,
								},
							]}
							active={scheduleTab}
							onChange={setScheduleTab}
						/>
					}
				>
					{schedule.length > 0 ? (
						<ul className='divide-y divide-border-main/50 py-1'>
							{schedule.map(item => (
								<ScheduleRow
									key={item.booking._id}
									item={item}
									kind={scheduleTab}
								/>
							))}
						</ul>
					) : (
						<div className='flex h-full min-h-48 items-center justify-center p-8 text-center text-xs text-text-muted'>
							{scheduleTab === 'pickups'
								? 'No confirmed pickups scheduled in the next 7 days.'
								: 'No active rentals due for return in the next 7 days.'}
						</div>
					)}
				</DashboardCard>
			</div>

			<div className='grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3'>
				<DashboardCard
					title='Fleet snapshot'
					subtitle={`${fleet.total} total · ${fleet.available} marked available`}
					href='/admin/vehicles'
				>
					<div className='space-y-5 p-5 sm:p-6'>
						<div className='space-y-3'>
							<div className='flex h-3 overflow-hidden rounded-full bg-border-main'>
								<div
									className='bg-primary'
									style={{ width: `${toPercent(fleet.onRoad)}%` }}
								/>
								<div
									className='bg-emerald-500'
									style={{ width: `${toPercent(idle)}%` }}
								/>
								<div
									className='bg-zinc-400'
									style={{ width: `${toPercent(fleet.unavailable)}%` }}
								/>
							</div>
							<ul className='space-y-2 text-sm'>
								{[
									{
										label: 'Active rentals (on road)',
										value: fleet.onRoad,
										dot: 'bg-primary',
									},
									{
										label: 'Idle & available',
										value: idle,
										dot: 'bg-emerald-500',
									},
									{
										label: 'Unavailable / offline',
										value: fleet.unavailable,
										dot: 'bg-zinc-400',
									},
								].map(row => (
									<li key={row.label} className='flex items-center gap-2.5'>
										<span className={`h-2.5 w-2.5 rounded-full ${row.dot}`} />
										<span className='flex-1 text-text-muted'>{row.label}</span>
										<span className='font-mono font-semibold text-text-main'>
											{row.value}
										</span>
									</li>
								))}
							</ul>
						</div>

						<div className='space-y-3 border-t border-border-main/60 pt-5'>
							<p className='text-xs font-semibold uppercase tracking-wider text-text-muted'>
								Top categories
							</p>
							{stats.topCategories.map(category => (
								<div key={category._id} className='space-y-1.5'>
									<div className='flex items-center justify-between text-xs'>
										<span className='font-semibold text-text-main'>
											{category.name}
										</span>
										<span className='font-mono text-text-muted'>
											{category.count}
										</span>
									</div>
									<div className='h-1.5 overflow-hidden rounded-full bg-border-main'>
										<div
											className='h-full rounded-full bg-primary'
											style={{ width: `${toPercent(category.count)}%` }}
										/>
									</div>
								</div>
							))}
							{stats.topCategories.length === 0 && (
								<p className='text-xs text-text-muted'>
									No categories created yet.
								</p>
							)}
						</div>
					</div>
				</DashboardCard>

				<DashboardCard
					title='Newest users'
					subtitle='Latest registrations'
					href='/admin/users'
					linkLabel='All users'
				>
					<ul className='divide-y divide-border-main/50 px-5 py-1 sm:px-6'>
						{recentUsers.map(user => {
							const role = (user.role || 'USER') as UserRole
							const roleInfo = ROLE_CONFIG[role] ?? ROLE_CONFIG.USER
							const RoleIcon = roleInfo.icon
							const fullName = `${user.firstName} ${user.lastName}`.trim()

							return (
								<li key={user._id} className='flex items-center gap-3 py-3'>
									<UserAvatar name={fullName} src={user.avatarUrl} size={40} />
									<div className='min-w-0 flex-1'>
										<p
											className={`truncate text-sm font-semibold ${roleInfo.nameColor}`}
										>
											{fullName}
										</p>
										<p className='truncate text-xs text-text-muted'>
											{user.email}
										</p>
									</div>
									<span
										className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${roleInfo.bg}`}
									>
										<RoleIcon className='h-3 w-3' />
										{roleInfo.label}
									</span>
								</li>
							)
						})}
						{recentUsers.length === 0 && (
							<li className='py-8 text-center text-xs text-text-muted'>
								No users registered yet.
							</li>
						)}
					</ul>
				</DashboardCard>

				<DashboardCard
					title='Latest messages'
					subtitle='From the contact form'
					href='/admin/contacts'
				>
					<ul className='divide-y divide-border-main/50 px-5 py-1 sm:px-6'>
						{latestMessages.map(message => (
							<li key={message._id} className='py-3'>
								<div className='flex items-center gap-2'>
									<Mail className='h-3.5 w-3.5 shrink-0 text-text-subtle' />
									<p className='flex-1 truncate text-sm font-semibold text-text-main'>
										{message.subject}
									</p>
									<span className='shrink-0 text-[11px] text-text-subtle'>
										{timeAgo(message.createdAt)}
									</span>
								</div>
								<p className='mt-1 truncate text-xs text-text-muted'>
									{message.name}: {message.message}
								</p>
							</li>
						))}
						{latestMessages.length === 0 && (
							<li className='py-8 text-center text-xs text-text-muted'>
								No messages received yet.
							</li>
						)}
					</ul>
				</DashboardCard>
			</div>
		</div>
	)
}
