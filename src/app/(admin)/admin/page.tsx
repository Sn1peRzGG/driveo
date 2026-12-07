'use client'

import { ROLE_CONFIG } from '@/constants/roleConfig'
import Loading from '@/src/app/loading'
import BookingStatusBadge from '@/src/components/ui/BookingStatusBadge'
import { useAdminBookings } from '@/src/hooks/admin/useAdminBookings'
import { useAdminCategories } from '@/src/hooks/admin/useAdminCategories'
import { useAdminUsers } from '@/src/hooks/admin/useAdminUsers'
import { useAdminVehicles } from '@/src/hooks/admin/useAdminVehicles'
import { BASE_URL } from '@/src/lib/api'
import type { BookingStatus } from '@/src/types/booking'
import type { UserRole } from '@/src/types/user'
import {
	ArrowUpRight,
	CalendarClock,
	Car,
	ChevronLeft,
	ChevronRight,
	DollarSign,
	Layers,
	Phone,
	Sparkles,
	Users,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'

const CATEGORIES_PER_PAGE = 6

export default function AdminPage() {
	const [categoryPage, setCategoryPage] = useState(0)

	const { allBookings: bookings, isLoading: bookingsLoading } =
		useAdminBookings()
	const { allVehicles: vehicles, isLoading: vehiclesLoading } =
		useAdminVehicles()
	const { allCategories: categories, isLoading: categoriesLoading } =
		useAdminCategories()
	const { allUsers: users, isLoading: usersLoading } = useAdminUsers()

	if (bookingsLoading || vehiclesLoading || categoriesLoading || usersLoading) {
		return <Loading />
	}

	const totalRevenue =
		bookings?.reduce(
			(sum: number, booking: any) => sum + (booking.totalPrice || 0),
			0,
		) || 0

	const pendingBookings =
		bookings?.filter((b: any) => b.status === 'PENDING').length || 0

	const totalVehicles = vehicles?.length || 0
	const totalUsers = users?.length || 0

	const recentBookings = bookings
		? [...bookings]
				.sort(
					(a: any, b: any) =>
						new Date(b.createdAt || 0).getTime() -
						new Date(a.createdAt || 0).getTime(),
				)
				.slice(0, 5)
		: []

	const categoriesWithCounts =
		categories?.map((cat: any) => {
			const count =
				vehicles?.filter((v: any) => {
					const catId =
						typeof v.category === 'object' ? v.category?._id : v.category
					return catId === cat._id
				}).length || 0
			return { ...cat, count }
		}) || []

	const totalCategoryPages = Math.max(
		1,
		Math.ceil(categoriesWithCounts.length / CATEGORIES_PER_PAGE),
	)
	const safeCategoryPage = Math.min(categoryPage, totalCategoryPages - 1)
	const visibleCategories = categoriesWithCounts.slice(
		safeCategoryPage * CATEGORIES_PER_PAGE,
		safeCategoryPage * CATEGORIES_PER_PAGE + CATEGORIES_PER_PAGE,
	)

	const recentUsers = users
		? [...users]
				.sort(
					(a: any, b: any) =>
						new Date(b.createdAt || 0).getTime() -
						new Date(a.createdAt || 0).getTime(),
				)
				.slice(0, 5)
		: []

	const latestVehicles = vehicles
		? [...vehicles]
				.sort(
					(a: any, b: any) =>
						new Date(b.createdAt || 0).getTime() -
						new Date(a.createdAt || 0).getTime(),
				)
				.slice(0, 5)
		: []

	const kpiCards = [
		{
			label: 'Total Revenue',
			value: `$${totalRevenue.toLocaleString('en-US', {
				minimumFractionDigits: 2,
				maximumFractionDigits: 2,
			})}`,
			subtext: `${bookings?.length || 0} total bookings`,
			icon: DollarSign,
			iconBg: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
			accentBorder: 'hover:border-emerald-500/40',
			highlight: false,
		},
		{
			label: 'Pending Bookings',
			value: pendingBookings,
			subtext: pendingBookings > 0 ? 'Requires action' : 'All caught up',
			icon: CalendarClock,
			iconBg:
				pendingBookings > 0
					? 'bg-accent/15 text-accent border-accent/30'
					: 'bg-primary/10 text-primary border-primary/20',
			accentBorder:
				pendingBookings > 0
					? 'border-accent/40 bg-accent/[0.03] hover:border-accent/70'
					: 'hover:border-primary/40',
			highlight: pendingBookings > 0,
		},
		{
			label: 'Fleet Vehicles',
			value: totalVehicles,
			subtext: `Across ${categories?.length || 0} categories`,
			icon: Car,
			iconBg: 'bg-primary/10 text-primary border-primary/20',
			accentBorder: 'hover:border-primary/40',
			highlight: false,
		},
		{
			label: 'Registered Users',
			value: totalUsers,
			subtext: 'Active platform accounts',
			icon: Users,
			iconBg: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
			accentBorder: 'hover:border-sky-500/40',
			highlight: false,
		},
	]

	return (
		<div className='min-h-screen bg-main-bg p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8 antialiased'>
			<div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2 border-b border-border-main/60'>
				<div>
					<div className='inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-2'>
						<Sparkles className='w-3.5 h-3.5' />
						<span>Fleet Command Center</span>
					</div>
					<h1 className='text-2xl sm:text-3xl font-bold text-text-main tracking-tight'>
						Dashboard Overview
					</h1>
					<p className='text-text-muted text-xs sm:text-sm mt-1'>
						Real-time metrics across bookings, vehicles, categories, and users.
					</p>
				</div>

				<div className='flex flex-wrap items-center gap-2.5'>
					<Link
						href='/admin/bookings'
						className='inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-card-bg border border-border-main text-text-main hover:bg-ui-hover hover:border-border-strong/40 transition-all shadow-xs'
					>
						<span>Manage Bookings</span>
						<ArrowUpRight className='w-3.5 h-3.5 text-text-muted' />
					</Link>
					<Link
						href='/admin/vehicles'
						className='inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-primary hover:bg-primary-hover text-white transition-all shadow-sm shadow-primary/20'
					>
						<span>Fleet Inventory</span>
						<ArrowUpRight className='w-3.5 h-3.5' />
					</Link>
				</div>
			</div>

			<div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5'>
				{kpiCards.map(card => {
					const Icon = card.icon
					return (
						<div
							key={card.label}
							className={`group relative overflow-hidden bg-card-bg p-5 sm:p-6 rounded-2xl border border-border-main shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${card.accentBorder}`}
						>
							<div className='flex items-start justify-between gap-4'>
								<div className='min-w-0'>
									<p className='text-xs font-semibold text-text-muted uppercase tracking-wider truncate'>
										{card.label}
									</p>
									<p
										className={`text-2xl sm:text-3xl font-bold mt-2 font-mono tracking-tight truncate ${
											card.highlight ? 'text-accent' : 'text-text-main'
										}`}
									>
										{card.value}
									</p>
								</div>
								<div
									className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${card.iconBg}`}
								>
									<Icon className='w-5 h-5' />
								</div>
							</div>
							<div className='mt-4 pt-3 border-t border-border-main/50 flex items-center justify-between text-xs'>
								<span
									className={
										card.highlight
											? 'font-semibold text-accent'
											: 'text-text-muted'
									}
								>
									{card.subtext}
								</span>
								{card.highlight && (
									<span className='relative flex h-2 w-2'>
										<span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75' />
										<span className='relative inline-flex rounded-full h-2 w-2 bg-accent' />
									</span>
								)}
							</div>
						</div>
					)
				})}
			</div>

			<div className='grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch'>
				<div className='xl:col-span-7 bg-card-bg rounded-2xl border border-border-main shadow-xs flex flex-col overflow-hidden'>
					<div className='p-5 sm:px-6 border-b border-border-main flex items-center justify-between gap-4'>
						<div>
							<h2 className='text-base font-bold text-text-main'>
								Recent Bookings
							</h2>
							<p className='text-xs text-text-muted mt-0.5'>
								Latest 5 reservation requests
							</p>
						</div>
						<Link
							href='/admin/bookings'
							className='text-xs font-semibold text-primary hover:text-primary-hover inline-flex items-center gap-1 transition-colors shrink-0'
						>
							<span>View all</span>
							<ArrowUpRight className='w-3.5 h-3.5' />
						</Link>
					</div>

					<div className='hidden sm:block overflow-x-auto flex-1'>
						<table className='w-full text-left border-collapse align-middle'>
							<thead>
								<tr className='bg-main-bg/70 text-text-muted text-[11px] font-semibold uppercase tracking-wider border-b border-border-main'>
									<th className='py-3.5 pl-6 pr-3'>Booking ID</th>
									<th className='py-3.5 px-3'>Contact</th>
									<th className='py-3.5 px-3'>Amount</th>
									<th className='py-3.5 pl-3 pr-6 text-right'>Status</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-border-main/50 text-sm'>
								{recentBookings.map((booking: any) => (
									<tr
										key={booking._id}
										className='hover:bg-ui-hover/60 transition-colors h-15'
									>
										<td className='py-3.5 pl-6 pr-3 font-mono text-xs font-semibold text-text-main'>
											<span className='px-2 py-1 rounded-md bg-main-bg border border-border-main'>
												#{booking._id.slice(-8).toUpperCase()}
											</span>
										</td>
										<td className='py-3.5 px-3 text-text-muted font-medium'>
											<div className='inline-flex items-center gap-1.5'>
												<Phone className='w-3.5 h-3.5 text-text-subtle shrink-0' />
												<span>{booking.phoneNumber || 'N/A'}</span>
											</div>
										</td>
										<td className='py-3.5 px-3 font-bold text-text-main font-mono'>
											${(booking.totalPrice || 0).toFixed(2)}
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

					<div className='sm:hidden divide-y divide-border-main/50'>
						{recentBookings.map((booking: any) => (
							<div
								key={booking._id}
								className='p-4 flex items-center justify-between gap-3 hover:bg-ui-hover/50 transition-colors'
							>
								<div className='space-y-1 min-w-0'>
									<div className='flex items-center gap-2'>
										<span className='font-mono text-xs font-bold text-text-main'>
											#{booking._id.slice(-8).toUpperCase()}
										</span>
										<span className='text-xs font-bold font-mono text-primary'>
											${(booking.totalPrice || 0).toFixed(2)}
										</span>
									</div>
									<p className='text-xs text-text-muted flex items-center gap-1.5 truncate'>
										<Phone className='w-3 h-3 text-text-subtle shrink-0' />
										{booking.phoneNumber || 'N/A'}
									</p>
								</div>
								<div className='shrink-0'>
									<BookingStatusBadge
										status={booking.status as BookingStatus}
									/>
								</div>
							</div>
						))}
					</div>

					{recentBookings.length === 0 && (
						<div className='p-8 text-center text-xs text-text-muted'>
							No bookings recorded yet.
						</div>
					)}
				</div>

				<div className='xl:col-span-5 bg-card-bg rounded-2xl border border-border-main shadow-xs p-5 sm:p-6 flex flex-col justify-between gap-5'>
					<div className='flex items-start justify-between gap-3'>
						<div>
							<div className='flex items-center gap-2'>
								<h2 className='text-base font-bold text-text-main'>
									Fleet by Category
								</h2>
								<span className='px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-primary/10 text-primary'>
									{categoriesWithCounts.length}
								</span>
							</div>
							<p className='text-xs text-text-muted mt-0.5'>
								Showing {visibleCategories.length} of{' '}
								{categoriesWithCounts.length} categories
							</p>
						</div>

						{totalCategoryPages > 1 && (
							<div className='flex items-center gap-1.5 shrink-0'>
								<button
									type='button'
									onClick={() => setCategoryPage(p => Math.max(0, p - 1))}
									disabled={safeCategoryPage === 0}
									aria-label='Previous categories'
									className='w-8 h-8 rounded-lg border border-border-main bg-main-bg/60 flex items-center justify-center text-text-main hover:bg-ui-hover disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer'
								>
									<ChevronLeft className='w-4 h-4' />
								</button>
								<span className='text-xs font-mono text-text-muted px-1'>
									{safeCategoryPage + 1}/{totalCategoryPages}
								</span>
								<button
									type='button'
									onClick={() =>
										setCategoryPage(p =>
											Math.min(totalCategoryPages - 1, p + 1),
										)
									}
									disabled={safeCategoryPage >= totalCategoryPages - 1}
									aria-label='Next categories'
									className='w-8 h-8 rounded-lg border border-border-main bg-main-bg/60 flex items-center justify-center text-text-main hover:bg-ui-hover disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer'
								>
									<ChevronRight className='w-4 h-4' />
								</button>
							</div>
						)}
					</div>

					{visibleCategories.length > 0 ? (
						<div className='grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3 gap-3 my-auto'>
							{visibleCategories.map((category: any) => {
								const sharePercent =
									totalVehicles > 0
										? Math.round((category.count / totalVehicles) * 100)
										: 0
								return (
									<div
										key={category._id}
										className='p-3.5 bg-main-bg/50 rounded-xl border border-border-main/80 flex flex-col justify-between min-h-26 hover:border-primary/50 hover:bg-ui-hover/60 transition-all group'
									>
										<div className='flex items-start justify-between gap-2'>
											<span className='text-xs font-bold text-text-main line-clamp-2 group-hover:text-primary transition-colors'>
												{category.name}
											</span>
											<Layers className='w-3.5 h-3.5 text-text-subtle group-hover:text-primary shrink-0 transition-colors' />
										</div>

										<div className='mt-3 space-y-1.5'>
											<div className='flex items-baseline justify-between gap-1'>
												<span className='text-xl font-bold text-text-main font-mono'>
													{category.count}
													<span className='text-[10px] font-sans font-medium uppercase tracking-wider text-text-muted ml-1'>
														cars
													</span>
												</span>
												<span className='text-[10px] font-mono text-text-muted'>
													{sharePercent}%
												</span>
											</div>
											<div className='w-full h-1.5 rounded-full bg-border-main overflow-hidden'>
												<div
													className='h-full rounded-full bg-primary transition-all duration-300'
													style={{ width: `${sharePercent}%` }}
												/>
											</div>
										</div>
									</div>
								)
							})}
						</div>
					) : (
						<div className='py-10 text-center text-xs text-text-muted'>
							No categories created yet.
						</div>
					)}
				</div>
			</div>

			<div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
				<div className='bg-card-bg rounded-2xl border border-border-main shadow-xs p-5 sm:p-6 flex flex-col'>
					<div className='flex items-center justify-between gap-4 pb-3 border-b border-border-main/60 shrink-0'>
						<div>
							<h2 className='text-base font-bold text-text-main'>
								Latest Registered Users
							</h2>
							<p className='text-xs text-text-muted mt-0.5'>
								Newest members and assigned roles
							</p>
						</div>
						<Link
							href='/admin/users'
							className='text-xs font-semibold text-primary hover:text-primary-hover inline-flex items-center gap-1 transition-colors shrink-0'
						>
							<span>All users</span>
							<ArrowUpRight className='w-3.5 h-3.5' />
						</Link>
					</div>

					<div className='divide-y divide-border-main/50 flex-1 mt-1'>
						{recentUsers.map((user: any) => {
							const userRole: UserRole = user.role || 'USER'
							const roleInfo = ROLE_CONFIG[userRole] ?? ROLE_CONFIG.USER
							const RoleIcon = roleInfo.icon
							const firstName = user.firstName || 'User'
							const lastName = user.lastName || ''

							return (
								<div
									key={user._id}
									className='flex items-center gap-3.5 py-3.5 px-2 -mx-2 rounded-xl hover:bg-ui-hover/60 transition-colors'
								>
									<div className='relative w-10 h-10 rounded-full bg-primary/10 border border-primary/25 overflow-hidden shrink-0 flex items-center justify-center'>
										{user.avatarUrl ? (
											<Image
												src={`${BASE_URL}${user.avatarUrl}`}
												alt={firstName}
												fill
												sizes='40px'
												className='object-contain'
											/>
										) : (
											<span className='text-primary font-bold text-sm uppercase'>
												{firstName[0]}
											</span>
										)}
									</div>

									<div className='flex-1 min-w-0'>
										<p
											className={`text-sm font-semibold truncate ${roleInfo.nameColor}`}
										>
											{firstName} {lastName}
										</p>
										<p className='text-xs text-text-muted truncate mt-0.5'>
											{user.email}
										</p>
									</div>

									<span
										className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] uppercase font-bold tracking-wider border shrink-0 ${roleInfo.bg}`}
									>
										<RoleIcon className='w-3 h-3' />
										<span>{roleInfo.label}</span>
									</span>
								</div>
							)
						})}
						{recentUsers.length === 0 && (
							<p className='text-xs text-text-muted py-8 text-center'>
								No users registered yet.
							</p>
						)}
					</div>
				</div>

				<div className='bg-card-bg rounded-2xl border border-border-main shadow-xs p-5 sm:p-6 flex flex-col'>
					<div className='flex items-center justify-between gap-4 pb-3 border-b border-border-main/60 shrink-0'>
						<div>
							<h2 className='text-base font-bold text-text-main'>
								Recently Added Vehicles
							</h2>
							<p className='text-xs text-text-muted mt-0.5'>
								Latest additions to your rental fleet
							</p>
						</div>
						<Link
							href='/admin/vehicles'
							className='text-xs font-semibold text-primary hover:text-primary-hover inline-flex items-center gap-1 transition-colors shrink-0'
						>
							<span>All vehicles</span>
							<ArrowUpRight className='w-3.5 h-3.5' />
						</Link>
					</div>

					<div className='divide-y divide-border-main/50 flex-1 mt-1'>
						{latestVehicles.map((vehicle: any) => {
							const imageUrl = vehicle.images?.[0] || vehicle.imageUrl
							return (
								<div
									key={vehicle._id}
									className='flex items-center gap-3.5 py-3.5 px-2 -mx-2 rounded-xl hover:bg-ui-hover/60 transition-colors'
								>
									<div className='relative w-14 h-11 rounded-xl bg-main-bg overflow-hidden shrink-0 border border-border-main flex items-center justify-center p-1'>
										{imageUrl ? (
											<Image
												src={`${BASE_URL}${imageUrl}`}
												alt={vehicle.name || 'Vehicle'}
												fill
												sizes='56px'
												className='object-contain p-1'
											/>
										) : (
											<Car className='w-5 h-5 text-text-subtle' />
										)}
									</div>

									<div className='flex-1 min-w-0'>
										<p className='text-sm font-bold text-text-main truncate'>
											{vehicle.name ||
												`${vehicle.brand?.name || ''} ${vehicle.model?.name || ''}`}
										</p>
										<div className='flex items-center gap-1.5 mt-1 text-xs text-text-muted truncate'>
											{vehicle.year && (
												<span className='px-1.5 py-0.5 rounded bg-main-bg border border-border-main text-[11px] font-mono'>
													{vehicle.year}
												</span>
											)}
											<span className='truncate'>
												{vehicle.transmission || vehicle.fuelType || ''}
											</span>
										</div>
									</div>

									<div className='text-right shrink-0 flex flex-col items-end justify-center'>
										{vehicle.oldPrice && (
											<span className='text-[11px] text-text-subtle line-through font-mono leading-none mb-0.5'>
												${vehicle.oldPrice.toFixed(2)}
											</span>
										)}
										<span className='text-sm font-bold text-text-main font-mono'>
											${(vehicle.pricePerDay || 0).toFixed(2)}
											<span className='text-[10px] text-text-muted font-sans font-normal'>
												/day
											</span>
										</span>
									</div>
								</div>
							)
						})}
						{latestVehicles.length === 0 && (
							<p className='text-xs text-text-muted py-8 text-center'>
								No vehicles added yet.
							</p>
						)}
					</div>
				</div>
			</div>
		</div>
	)
}
