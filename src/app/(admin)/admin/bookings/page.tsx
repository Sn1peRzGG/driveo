'use client'

import {
	bookingFilterActiveStyles,
	bookingStatusMeta,
} from '@/constants/bookingStatus'
import DropdownInput from '@/src/components/ui/DropdownInput'
import Pagination from '@/src/components/ui/Pagination'
import {
	BOOKING_STATUSES,
	BOOKING_TRANSITIONS,
	getBookingCustomerName,
	getBookingUser,
	getBookingVehicleName,
	useAdminBookings,
	type AdminBooking,
} from '@/src/hooks/admin/useAdminBookings'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import {
	formatCurrency,
	formatDate,
	formatDateTime,
	getLastRentalDay,
	getRentalDays,
} from '@/src/lib/format'
import type { BookingStatus } from '@/src/types/booking'
import { Eye, RefreshCw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { BookingStatusBadge } from '../_components/AdminBadges'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import ConfirmDialog from '../_components/ConfirmDialog'
import DetailsModal, { type DetailItem } from '../_components/DetailsModal'
import FilterTabs from '../_components/FilterTabs'
import RowActions from '../_components/RowActions'
import SelectDialog from '../_components/SelectDialog'

type StatusFilter = BookingStatus | 'ALL'

const getShortId = (booking: AdminBooking) => booking._id.slice(0, 8)

const buildDetails = (booking: AdminBooking): DetailItem[] => {
	const user = getBookingUser(booking)

	return [
		{ label: 'Booking ID', value: booking._id, wide: true },
		{ label: 'Status', value: <BookingStatusBadge status={booking.status} /> },
		{ label: 'Created', value: formatDateTime(booking.createdAt) },
		{ label: 'Customer', value: getBookingCustomerName(booking) },
		{ label: 'Customer email', value: user?.email },
		{ label: 'Contact phone', value: booking.phoneNumber },
		{ label: 'Vehicle', value: getBookingVehicleName(booking) },
		{ label: 'Category', value: booking.vehicle?.category?.name },
		{ label: 'Pickup city', value: booking.pickupCity?.name },
		{ label: 'Return city', value: booking.returnCity?.name },
		{ label: 'Pickup date', value: formatDate(booking.startDate) },
		{
			label: 'Return date',
			value: formatDate(getLastRentalDay(booking.endDate)),
		},
		{
			label: 'Rental days',
			value: getRentalDays(booking.startDate, booking.endDate),
		},
		{
			label: 'Promo code',
			value: booking.promoCode?.code
				? `${booking.promoCode.code} (${booking.promoCode.discountPercentage ?? 0}%)`
				: undefined,
		},
		{ label: 'One-way fee', value: formatCurrency(booking.oneWayFee) },
		{ label: 'Discount', value: formatCurrency(booking.discountAmount) },
		{
			label: 'Cancellation fee',
			value:
				booking.cancellationFee > 0
					? `${formatCurrency(booking.cancellationFee)} (${booking.cancellationFeePaid ? 'paid' : 'unpaid'})`
					: formatCurrency(0),
		},
		{ label: 'Total price', value: formatCurrency(booking.totalPrice) },
	]
}

export default function AdminBookingsPage() {
	const {
		bookings,
		total,
		page,
		pages,
		limit,
		search,
		filters,
		hasActiveFilters,
		statusCounts,
		cityOptions,
		isLoading,
		isUpdating,
		isDeleting,
		setSearch,
		setFilter,
		setPage,
		setLimit,
		resetFilters,
		sort,
		setSort,
		updateStatus,
		deleteBooking,
	} = useAdminBookings()

	const [viewTarget, setViewTarget] = useState<AdminBooking | null>(null)
	const [statusTarget, setStatusTarget] = useState<AdminBooking | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<AdminBooking | null>(null)

	const tabs: { value: StatusFilter; label: string; count: number }[] = [
		{ value: 'ALL', label: 'All', count: statusCounts.ALL || 0 },
		...BOOKING_STATUSES.map(status => ({
			value: status,
			label: bookingStatusMeta[status].label,
			count: statusCounts[status] || 0,
		})),
	]

	const columns: Column<AdminBooking>[] = [
		{
			header: 'Booking',
			sortKey: 'created',
			accessor: booking => (
				<div>
					<p className='font-semibold text-text-main'>#{getShortId(booking)}</p>
					<p className='text-xs text-text-subtle'>
						{formatDateTime(booking.createdAt)}
					</p>
				</div>
			),
		},
		{
			header: 'Customer',
			sortKey: 'customer',
			accessor: booking => (
				<div>
					<p className='font-semibold text-text-main'>
						{getBookingCustomerName(booking)}
					</p>
					<p className='text-xs text-text-subtle'>
						{getBookingUser(booking)?.email || booking.phoneNumber}
					</p>
				</div>
			),
		},
		{
			header: 'Vehicle',
			sortKey: 'vehicle',
			accessor: booking => (
				<div>
					<p className='font-semibold text-text-main'>
						{getBookingVehicleName(booking)}
					</p>
					<p className='text-xs text-text-subtle'>
						{booking.vehicle?.category?.name}
					</p>
				</div>
			),
		},
		{
			header: 'Period',
			sortKey: 'period',
			accessor: booking => (
				<div className='whitespace-nowrap'>
					<p className='text-text-main'>
						{formatDate(booking.startDate)} –{' '}
						{formatDate(getLastRentalDay(booking.endDate))}
					</p>
					<p className='text-xs text-text-subtle'>
						{getRentalDays(booking.startDate, booking.endDate)} days
					</p>
				</div>
			),
		},
		{
			header: 'Route',
			sortKey: 'route',
			accessor: booking =>
				booking.pickupCity?._id === booking.returnCity?._id ? (
					<p className='text-text-main'>{booking.pickupCity?.name ?? '—'}</p>
				) : (
					<div>
						<p className='text-text-main'>{booking.pickupCity?.name ?? '—'}</p>
						<p className='text-xs text-text-subtle'>
							to {booking.returnCity?.name ?? '—'}
						</p>
					</div>
				),
		},
		{
			header: 'Total',
			sortKey: 'total',
			accessor: booking => (
				<div className='whitespace-nowrap'>
					<p className='font-semibold text-text-main'>
						{formatCurrency(booking.totalPrice)}
					</p>
					{booking.cancellationFee > 0 && (
						<p className='text-xs text-text-subtle'>
							Fee {formatCurrency(booking.cancellationFee)},{' '}
							{booking.cancellationFeePaid ? 'paid' : 'unpaid'}
						</p>
					)}
				</div>
			),
		},
		{
			header: 'Status',
			sortKey: 'status',
			accessor: booking => <BookingStatusBadge status={booking.status} />,
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: booking => (
				<RowActions
					actions={[
						{
							label: 'View details',
							icon: Eye,
							onClick: () => setViewTarget(booking),
						},
						{
							label: 'Change status',
							icon: RefreshCw,
							onClick: () => setStatusTarget(booking),
							hidden: BOOKING_TRANSITIONS[booking.status].length === 0,
						},
						{
							label: 'Delete booking',
							icon: Trash2,
							variant: 'danger',
							onClick: () => setDeleteTarget(booking),
						},
					]}
				/>
			),
		},
	]

	return (
		<div className='space-y-6 p-6'>
			<AdminPageHeader
				title='Bookings'
				description='Review rentals, move them through their lifecycle and clean up records.'
				total={total}
			/>

			<FilterTabs
				tabs={tabs}
				active={
					(filters.status === 'all' ? 'ALL' : filters.status) as StatusFilter
				}
				onChange={value => setFilter('status', value === 'ALL' ? 'all' : value)}
				activeClassName={bookingFilterActiveStyles}
			/>

			<AdminToolbar onReset={resetFilters} canReset={hasActiveFilters}>
				<div className='w-full lg:max-w-md'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder='Search by customer, vehicle, phone or ID'
					/>
				</div>
				<div className='w-full lg:w-56'>
					<DropdownInput
						label='City'
						options={[{ label: 'All Cities', value: 'all' }, ...cityOptions]}
						selected={filters.city}
						onSelect={value => setFilter('city', value)}
					/>
				</div>
			</AdminToolbar>

			<AdminTable
				sort={sort}
				onSort={setSort}
				columns={columns}
				data={bookings}
				keyExtractor={booking => booking._id}
				emptyMessage={isLoading ? 'Loading bookings...' : 'No bookings found.'}
			/>

			<Pagination
				currentPage={page}
				totalPages={pages}
				onPageChange={setPage}
				limit={limit}
				onLimitChange={setLimit}
				limitOptions={ADMIN_LIMIT_OPTIONS}
			/>

			<DetailsModal
				isOpen={!!viewTarget}
				onClose={() => setViewTarget(null)}
				title={viewTarget ? `Booking #${getShortId(viewTarget)}` : 'Booking'}
				items={viewTarget ? buildDetails(viewTarget) : []}
			/>

			<SelectDialog
				isOpen={!!statusTarget}
				onClose={() => setStatusTarget(null)}
				title='Change booking status'
				description={
					statusTarget
						? `Booking #${getShortId(statusTarget)} is currently ${bookingStatusMeta[statusTarget.status].label.toLowerCase()}.`
						: undefined
				}
				fieldLabel='New status'
				options={
					statusTarget
						? BOOKING_TRANSITIONS[statusTarget.status].map(status => ({
								label: bookingStatusMeta[status].label,
								value: status,
							}))
						: []
				}
				confirmText='Update status'
				isLoading={isUpdating}
				onConfirm={status =>
					statusTarget &&
					updateStatus(statusTarget._id, status as BookingStatus, () =>
						setStatusTarget(null),
					)
				}
			/>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete booking'
				description={
					deleteTarget
						? `Booking #${getShortId(deleteTarget)} for ${getBookingCustomerName(deleteTarget)} will be removed from the database permanently. To keep the record, cancel the booking instead.`
						: ''
				}
				confirmText='Delete booking'
				isLoading={isDeleting}
				onConfirm={() =>
					deleteTarget &&
					deleteBooking(deleteTarget._id, () => setDeleteTarget(null))
				}
			/>
		</div>
	)
}
