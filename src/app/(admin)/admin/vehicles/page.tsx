'use client'

import DropdownInput from '@/src/components/ui/DropdownInput'
import Pagination from '@/src/components/ui/Pagination'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import {
	FUEL_TYPE_OPTIONS,
	TRANSMISSION_OPTIONS,
	getVehicleName,
	useAdminVehicles,
	type AdminVehicle,
} from '@/src/hooks/admin/useAdminVehicles'
import { BASE_URL } from '@/src/lib/api'
import { formatCurrency } from '@/src/lib/format'
import { Car, Eye, Pencil, Plus, Power, RotateCcw, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { ToggleBadge } from '../_components/AdminBadges'
import AdminButton from '../_components/AdminButton'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import ConfirmDialog from '../_components/ConfirmDialog'
import DetailsModal, { type DetailItem } from '../_components/DetailsModal'
import RowActions from '../_components/RowActions'
import VehicleFormModal from '../_components/VehicleFormModal'

const AVAILABILITY_OPTIONS = [
	{ label: 'All Statuses', value: 'all' },
	{ label: 'Available', value: 'available' },
	{ label: 'Unavailable', value: 'unavailable' },
]

const getLabel = (options: { label: string; value: string }[], value: string) =>
	options.find(option => option.value === value)?.label ?? value

const buildDetails = (vehicle: AdminVehicle): DetailItem[] => [
	{ label: 'Vehicle ID', value: vehicle._id, wide: true },
	{ label: 'Brand', value: vehicle.brand?.name },
	{ label: 'Model', value: vehicle.model?.name },
	{ label: 'Year', value: vehicle.year },
	{ label: 'Category', value: vehicle.category?.name },
	{ label: 'Current city', value: vehicle.city?.name },
	{ label: 'Price per day', value: formatCurrency(vehicle.pricePerDay) },
	{ label: 'Type', value: vehicle.type },
	{ label: 'Seats', value: vehicle.seats },
	{ label: 'Doors', value: vehicle.doors },
	{
		label: 'Transmission',
		value: getLabel(TRANSMISSION_OPTIONS, vehicle.transmission),
	},
	{ label: 'Fuel type', value: getLabel(FUEL_TYPE_OPTIONS, vehicle.fuelType) },
	{
		label: 'Availability',
		value: (
			<ToggleBadge
				value={vehicle.isAvailable}
				trueLabel='Available'
				falseLabel='Unavailable'
			/>
		),
	},
	{ label: 'Features', value: vehicle.features?.join(', '), wide: true },
	{ label: 'Description', value: vehicle.description, wide: true },
]

function VehicleThumb({ vehicle }: { vehicle: AdminVehicle }) {
	return (
		<div className='flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-main bg-main-bg text-text-subtle'>
			{vehicle.images?.[0] ? (
				<Image
					src={`${BASE_URL}${vehicle.images[0]}`}
					alt={getVehicleName(vehicle)}
					width={96}
					height={96}
					className='h-full w-full object-contain'
					sizes='6rem'
				/>
			) : (
				<Car size={18} />
			)}
		</div>
	)
}

export default function AdminVehiclesPage() {
	const {
		vehicles,
		total,
		page,
		pages,
		limit,
		search,
		filters,
		hasActiveFilters,
		filterOptions,
		lookups,
		isLoading,
		isSaving,
		isTogglingAvailability,
		isDeleting,
		isRestoring,
		setSearch,
		setFilter,
		setPage,
		setLimit,
		resetFilters,
		createVehicle,
		updateVehicle,
		setAvailability,
		deleteVehicle,
		restoreVehicle,
	} = useAdminVehicles()

	const [formTarget, setFormTarget] = useState<AdminVehicle | 'create' | null>(
		null,
	)
	const [viewTarget, setViewTarget] = useState<AdminVehicle | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<AdminVehicle | null>(null)

	const editingVehicle =
		formTarget && formTarget !== 'create' ? formTarget : null

	const columns: Column<AdminVehicle>[] = [
		{
			header: 'Vehicle',
			accessor: vehicle => (
				<div className='flex items-center gap-3'>
					<VehicleThumb vehicle={vehicle} />
					<div className='min-w-0'>
						<p className='truncate font-semibold text-text-main'>
							{getVehicleName(vehicle)}
						</p>
						<p className='text-xs text-text-subtle'>{vehicle.year}</p>
					</div>
				</div>
			),
		},
		{
			header: 'Category',
			accessor: vehicle => (
				<span className='text-text-main'>{vehicle.category?.name ?? '—'}</span>
			),
		},
		{
			header: 'City',
			accessor: vehicle => (
				<span className='text-text-main'>{vehicle.city?.name ?? '—'}</span>
			),
		},
		{
			header: 'Specs',
			accessor: vehicle => (
				<div className='whitespace-nowrap'>
					<p className='text-text-main'>
						{vehicle.seats} seats, {vehicle.doors} doors
					</p>
					<p className='text-xs text-text-subtle'>
						{getLabel(TRANSMISSION_OPTIONS, vehicle.transmission)},{' '}
						{getLabel(FUEL_TYPE_OPTIONS, vehicle.fuelType).toLowerCase()}
					</p>
				</div>
			),
		},
		{
			header: 'Price',
			accessor: vehicle => (
				<div className='whitespace-nowrap'>
					<p className='font-semibold text-text-main'>
						{formatCurrency(vehicle.pricePerDay)}
					</p>
					<p className='text-xs text-text-subtle'>per day</p>
				</div>
			),
		},
		{
			header: 'Status',
			accessor: vehicle => (
				<ToggleBadge
					value={vehicle.isAvailable}
					trueLabel='Available'
					falseLabel='Unavailable'
				/>
			),
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: vehicle => (
				<RowActions
					actions={[
						{
							label: 'View details',
							icon: Eye,
							onClick: () => setViewTarget(vehicle),
						},
						{
							label: 'Edit vehicle',
							icon: Pencil,
							onClick: () => setFormTarget(vehicle),
						},
						{
							label: vehicle.isAvailable
								? 'Mark unavailable'
								: 'Mark available',
							icon: Power,
							disabled: isTogglingAvailability,
							onClick: () => setAvailability(vehicle._id, !vehicle.isAvailable),
						},
						...(vehicle.isDeleted
							? [
									{
										label: 'Restore vehicle',
										icon: RotateCcw,
										disabled: isRestoring,
										onClick: () => restoreVehicle(vehicle._id),
									},
								]
							: [
									{
										label: 'Delete vehicle',
										icon: Trash2,
										variant: 'danger' as const,
										disabled: isDeleting,
										onClick: () => setDeleteTarget(vehicle),
									},
								]),
					]}
				/>
			),
		},
	]

	return (
		<div className='space-y-6 p-6'>
			<AdminPageHeader
				title='Vehicles'
				description='Maintain the fleet, pricing and availability.'
				total={total}
				actions={
					<AdminButton
						icon={<Plus size={16} />}
						onClick={() => setFormTarget('create')}
					>
						Add vehicle
					</AdminButton>
				}
			/>

			<AdminToolbar onReset={resetFilters} canReset={hasActiveFilters}>
				<div className='w-full lg:max-w-sm'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder='Search by brand, model, year or ID'
					/>
				</div>
				<div className='grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:w-auto'>
					<div className='lg:w-44'>
						<DropdownInput
							portal
							label='Brand'
							options={[
								{ label: 'All Brands', value: 'all' },
								...filterOptions.brands,
							]}
							selected={filters.brand}
							onSelect={value => setFilter('brand', value)}
						/>
					</div>
					<div className='lg:w-44'>
						<DropdownInput
							portal
							label='Category'
							options={[
								{ label: 'All Categories', value: 'all' },
								...filterOptions.categories,
							]}
							selected={filters.category}
							onSelect={value => setFilter('category', value)}
						/>
					</div>
					<div className='lg:w-44'>
						<DropdownInput
							portal
							label='City'
							options={[
								{ label: 'All Cities', value: 'all' },
								...filterOptions.cities,
							]}
							selected={filters.city}
							onSelect={value => setFilter('city', value)}
						/>
					</div>
					<div className='lg:w-44'>
						<DropdownInput
							portal
							label='Status'
							options={AVAILABILITY_OPTIONS}
							selected={filters.availability}
							onSelect={value => setFilter('availability', value)}
						/>
					</div>
				</div>
			</AdminToolbar>

			<AdminTable
				columns={columns}
				data={vehicles}
				keyExtractor={vehicle => vehicle._id}
				emptyMessage={isLoading ? 'Loading vehicles...' : 'No vehicles found.'}
			/>

			<Pagination
				currentPage={page}
				totalPages={pages}
				onPageChange={setPage}
				limit={limit}
				onLimitChange={setLimit}
				limitOptions={ADMIN_LIMIT_OPTIONS}
			/>

			<VehicleFormModal
				isOpen={formTarget !== null}
				onClose={() => setFormTarget(null)}
				vehicle={editingVehicle}
				lookups={lookups}
				isLoading={isSaving}
				onSubmit={values =>
					editingVehicle
						? updateVehicle(editingVehicle._id, values, () =>
								setFormTarget(null),
							)
						: createVehicle(values, () => setFormTarget(null))
				}
			/>

			<DetailsModal
				isOpen={!!viewTarget}
				onClose={() => setViewTarget(null)}
				title={viewTarget ? getVehicleName(viewTarget) : 'Vehicle'}
				items={viewTarget ? buildDetails(viewTarget) : []}
			>
				{viewTarget && viewTarget.images?.length > 0 && (
					<div className='flex flex-wrap gap-3'>
						{viewTarget.images.map(image => (
							<Image
								key={image}
								src={`${BASE_URL}${image}`}
								alt={getVehicleName(viewTarget)}
								width={128}
								height={96}
								className='h-24 w-32 rounded-xl border border-border-main object-contain'
								sizes='8rem'
							/>
						))}
					</div>
				)}
			</DetailsModal>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete vehicle'
				description={
					deleteTarget
						? `${getVehicleName(deleteTarget)} (${deleteTarget.year}) will be removed from the catalog and marked unavailable. Existing bookings are not changed.`
						: ''
				}
				confirmText='Delete vehicle'
				isLoading={isDeleting}
				onConfirm={() =>
					deleteTarget &&
					deleteVehicle(deleteTarget._id, () => setDeleteTarget(null))
				}
			/>
		</div>
	)
}
