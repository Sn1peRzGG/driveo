'use client'

import DropdownInput from '@/src/components/ui/DropdownInput'
import Pagination from '@/src/components/ui/Pagination'
import {
	PROMO_TYPE_OPTIONS,
	useAdminPromoCodes,
	type AdminPromoCode,
} from '@/src/hooks/admin/useAdminPromoCodes'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import {
	AdminVehicle,
	getVehicleName,
	useAdminVehicles,
} from '@/src/hooks/admin/useAdminVehicles'
import { formatDateToEuropean } from '@/src/utils/dateFormat'
import { Eye, Infinity, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ToggleBadge } from '../_components/AdminBadges'
import AdminButton from '../_components/AdminButton'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import ConfirmDialog from '../_components/ConfirmDialog'
import DetailsModal, { type DetailItem } from '../_components/DetailsModal'
import PromoCodeFormModal from '../_components/PromoCodeFormModal'
import RowActions from '../_components/RowActions'

const STATUS_OPTIONS = [
	{ label: 'All Statuses', value: 'all' },
	{ label: 'Active', value: 'active' },
	{ label: 'Inactive / Expired', value: 'inactive' },
]

const formatDate = (dateStr: string) => formatDateToEuropean(dateStr)

const getPromoStatus = (promo: AdminPromoCode) => {
	const now = Date.now()
	const start = new Date(promo.startDate).getTime()
	const end = new Date(promo.endDate).getTime()
	const isExhausted =
		promo.usageLimit > 0 && promo.usageCount >= promo.usageLimit
	return now >= start && now <= end && !isExhausted
}

const getVehicleLabel = (
	vehicle: AdminPromoCode['vehicle'],
	vehicles: AdminVehicle[] = [],
) => {
	if (!vehicle) return 'All vehicles'
	const id = typeof vehicle === 'string' ? vehicle : vehicle._id
	const fullVehicle = vehicles.find(v => v._id === id)
	if (fullVehicle) {
		return `${getVehicleName(fullVehicle)} (${fullVehicle.year})`
	}
	if (typeof vehicle === 'string') return vehicle

	const brandName =
		vehicle.brand && typeof vehicle.brand === 'object' ? vehicle.brand.name : ''
	const modelName =
		vehicle.model && typeof vehicle.model === 'object' ? vehicle.model.name : ''

	const name = `${brandName} ${modelName}`.trim()
	return name
		? `${name} ${vehicle.year ? `(${vehicle.year})` : ''}`.trim()
		: vehicle.year
			? `(${vehicle.year})`
			: id
}

const buildDetails = (promo: AdminPromoCode): DetailItem[] => [
	{ label: 'Promo ID', value: promo._id, wide: true },
	{ label: 'Code', value: promo.code },
	{ label: 'Discount', value: `${promo.discountPercentage}%` },
	{
		label: 'Type',
		value: promo.type === 'GLOBAL' ? 'Global' : 'Per Vehicle',
	},
	{ label: 'Applicable vehicle', value: getVehicleLabel(promo.vehicle) },
	{ label: 'Start date', value: formatDate(promo.startDate) },
	{ label: 'End date', value: formatDate(promo.endDate) },
	{
		label: 'Usage',
		value:
			promo.usageLimit > 0
				? `${promo.usageCount} / ${promo.usageLimit}`
				: `${promo.usageCount} (Unlimited)`,
	},
	{
		label: 'Status',
		value: (
			<ToggleBadge
				value={getPromoStatus(promo)}
				trueLabel='Active'
				falseLabel='Inactive'
			/>
		),
	},
]

export default function AdminPromoCodesPage() {
	const {
		promoCodes,
		total,
		page,
		pages,
		limit,
		search,
		filters,
		hasActiveFilters,
		lookups,
		isLoading,
		isSaving,
		isDeleting,
		setSearch,
		setFilter,
		setPage,
		setLimit,
		resetFilters,
		createPromoCode,
		updatePromoCode,
		deletePromoCode,
	} = useAdminPromoCodes()

	const { allVehicles } = useAdminVehicles()

	const [formTarget, setFormTarget] = useState<
		AdminPromoCode | 'create' | null
	>(null)
	const [viewTarget, setViewTarget] = useState<AdminPromoCode | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<AdminPromoCode | null>(null)

	const editingPromo = formTarget && formTarget !== 'create' ? formTarget : null

	const columns: Column<AdminPromoCode>[] = [
		{
			header: 'Code',
			accessor: promo => (
				<div>
					<p className='font-mono font-bold text-text-main'>{promo.code}</p>
					<p className='text-xs text-text-subtle'>
						{promo.type === 'GLOBAL'
							? 'Global'
							: getVehicleLabel(promo.vehicle)}
					</p>
				</div>
			),
		},
		{
			header: 'Discount',
			accessor: promo => (
				<span className='font-semibold text-primary'>
					{promo.discountPercentage}% OFF
				</span>
			),
		},
		{
			header: 'Validity period',
			accessor: promo => (
				<div className='whitespace-nowrap text-sm text-text-main'>
					{formatDate(promo.startDate)} – {formatDate(promo.endDate)}
				</div>
			),
		},
		{
			header: 'Usage',
			accessor: promo => (
				<span className='inline-flex items-center text-text-main'>
					{promo.usageCount} /{' '}
					{promo.usageLimit > 0 ? (
						promo.usageLimit
					) : (
						<Infinity size={16} className='ml-0.5 inline shrink-0' />
					)}
				</span>
			),
		},
		{
			header: 'Status',
			accessor: promo => (
				<ToggleBadge
					value={getPromoStatus(promo)}
					trueLabel='Active'
					falseLabel='Inactive'
				/>
			),
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: promo => (
				<RowActions
					actions={[
						{
							label: 'View details',
							icon: Eye,
							onClick: () => setViewTarget(promo),
						},
						{
							label: 'Edit promo code',
							icon: Pencil,
							onClick: () => setFormTarget(promo),
						},
						{
							label: 'Delete promo code',
							icon: Trash2,
							variant: 'danger',
							onClick: () => setDeleteTarget(promo),
						},
					]}
				/>
			),
		},
	]

	return (
		<div className='space-y-6 p-6'>
			<AdminPageHeader
				title='Promo Codes'
				description='Create and manage discount codes and promotional campaigns.'
				total={total}
				actions={
					<AdminButton
						icon={<Plus size={16} />}
						onClick={() => setFormTarget('create')}
					>
						Add promo code
					</AdminButton>
				}
			/>

			<AdminToolbar onReset={resetFilters} canReset={hasActiveFilters}>
				<div className='w-full lg:max-w-sm'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder='Search by code, vehicle or ID'
					/>
				</div>
				<div className='grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:w-auto'>
					<div className='lg:w-44'>
						<DropdownInput
							portal
							label='Type'
							options={[
								{ label: 'All Types', value: 'all' },
								...PROMO_TYPE_OPTIONS,
							]}
							selected={filters.type}
							onSelect={value => setFilter('type', value)}
						/>
					</div>
					<div className='lg:w-44'>
						<DropdownInput
							portal
							label='Status'
							options={STATUS_OPTIONS}
							selected={filters.status}
							onSelect={value => setFilter('status', value)}
						/>
					</div>
				</div>
			</AdminToolbar>

			<AdminTable
				columns={columns}
				data={promoCodes}
				keyExtractor={promo => promo._id}
				emptyMessage={
					isLoading ? 'Loading promo codes...' : 'No promo codes found.'
				}
			/>

			<Pagination
				currentPage={page}
				totalPages={pages}
				onPageChange={setPage}
				limit={limit}
				onLimitChange={setLimit}
				limitOptions={ADMIN_LIMIT_OPTIONS}
			/>

			<PromoCodeFormModal
				isOpen={formTarget !== null}
				onClose={() => setFormTarget(null)}
				promoCode={editingPromo}
				lookups={lookups}
				allVehicles={allVehicles}
				isLoading={isSaving}
				onSubmit={values =>
					editingPromo
						? updatePromoCode(editingPromo._id, values, () =>
								setFormTarget(null),
							)
						: createPromoCode(values, () => setFormTarget(null))
				}
			/>

			<DetailsModal
				isOpen={!!viewTarget}
				onClose={() => setViewTarget(null)}
				title={viewTarget ? viewTarget.code : 'Promo Code'}
				items={viewTarget ? buildDetails(viewTarget) : []}
			/>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete promo code'
				description={
					deleteTarget
						? `Promo code ${deleteTarget.code} will be permanently deleted.`
						: ''
				}
				confirmText='Delete code'
				isLoading={isDeleting}
				onConfirm={() =>
					deleteTarget &&
					deletePromoCode(deleteTarget._id, () => setDeleteTarget(null))
				}
			/>
		</div>
	)
}
