'use client'

import DropdownInput from '@/src/components/ui/DropdownInput'
import Pagination from '@/src/components/ui/Pagination'
import {
	PROMO_STATUS_OPTIONS,
	PROMO_TYPE_OPTIONS,
	getPromoStatus,
	getPromoVehicleLabel,
	useAdminPromoCodes,
	type AdminPromoCode,
	type PromoStatus,
} from '@/src/hooks/admin/useAdminPromoCodes'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import { formatDate, formatDateTime } from '@/src/lib/format'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AdminButton from '../_components/AdminButton'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import ConfirmDialog from '../_components/ConfirmDialog'
import FilterTabs from '../_components/FilterTabs'
import PromoCodeFormModal from '../_components/PromoCodeFormModal'
import RowActions from '../_components/RowActions'

type StatusFilter = PromoStatus | 'ALL'

const STATUS_STYLES: Record<PromoStatus, string> = {
	ACTIVE: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25',
	SCHEDULED: 'bg-sky-500/10 text-sky-500 border-sky-500/25',
	EXPIRED: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
	USED_UP: 'bg-amber-500/10 text-amber-500 border-amber-500/25',
}

const STATUS_LABELS = Object.fromEntries(
	PROMO_STATUS_OPTIONS.map(option => [option.value, option.label]),
) as Record<PromoStatus, string>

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
		statusCounts,
		vehicleOptions,
		isLoading,
		isSaving,
		isDeleting,
		setSearch,
		setFilter,
		setPage,
		setLimit,
		resetFilters,
		sort,
		setSort,
		createPromoCode,
		updatePromoCode,
		deletePromoCode,
	} = useAdminPromoCodes()

	const [formTarget, setFormTarget] = useState<
		AdminPromoCode | 'create' | null
	>(null)
	const [deleteTarget, setDeleteTarget] = useState<AdminPromoCode | null>(null)

	const editingCode = formTarget && formTarget !== 'create' ? formTarget : null

	const allCount = Object.values(statusCounts).reduce(
		(sum, count) => sum + count,
		0,
	)

	const tabs: { value: StatusFilter; label: string; count: number }[] = [
		{ value: 'ALL', label: 'All', count: allCount },
		...PROMO_STATUS_OPTIONS.map(option => ({
			value: option.value as PromoStatus,
			label: option.label,
			count: statusCounts[option.value] || 0,
		})),
	]

	const columns: Column<AdminPromoCode>[] = [
		{
			header: 'Code',
			sortKey: 'code',
			accessor: code => (
				<span className='rounded-md border border-border-main bg-main-bg px-2 py-1 font-mono text-xs font-bold text-text-main'>
					{code.code}
				</span>
			),
		},
		{
			header: 'Discount',
			sortKey: 'discount',
			accessor: code => (
				<span className='font-semibold text-text-main'>
					{code.discountPercentage}%
				</span>
			),
		},
		{
			header: 'Applies to',
			sortKey: 'appliesTo',
			accessor: code => (
				<span className='text-text-main'>{getPromoVehicleLabel(code)}</span>
			),
		},
		{
			header: 'Valid',
			sortKey: 'valid',
			accessor: code => (
				<div className='whitespace-nowrap text-xs'>
					<p className='text-text-main'>{formatDate(code.startDate)}</p>
					<p className='text-text-subtle'>to {formatDate(code.endDate)}</p>
				</div>
			),
		},
		{
			header: 'Used',
			sortKey: 'used',
			accessor: code => (
				<span className='whitespace-nowrap text-text-main'>
					{code.usageCount} / {code.usageLimit > 0 ? code.usageLimit : '∞'}
				</span>
			),
		},
		{
			header: 'Status',
			sortKey: 'status',
			accessor: code => {
				const status = getPromoStatus(code)
				return (
					<span
						className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status]}`}
					>
						{STATUS_LABELS[status]}
					</span>
				)
			},
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: code => (
				<RowActions
					actions={[
						{
							label: 'Edit promo code',
							icon: Pencil,
							onClick: () => setFormTarget(code),
						},
						{
							label:
								code.usageCount > 0
									? 'Used codes cannot be deleted'
									: 'Delete promo code',
							icon: Trash2,
							variant: 'danger',
							disabled: code.usageCount > 0,
							onClick: () => setDeleteTarget(code),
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
				description='Discount codes customers can apply to a booking.'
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

			<FilterTabs
				tabs={tabs}
				active={
					(filters.status === 'all' ? 'ALL' : filters.status) as StatusFilter
				}
				onChange={value => setFilter('status', value === 'ALL' ? 'all' : value)}
			/>

			<AdminToolbar onReset={resetFilters} canReset={hasActiveFilters}>
				<div className='w-full lg:max-w-md'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder='Search by code or vehicle'
					/>
				</div>
				<div className='w-full lg:w-52'>
					<DropdownInput
						label='Type'
						options={[
							{ label: 'All Types', value: 'all' },
							...PROMO_TYPE_OPTIONS,
						]}
						selected={filters.type}
						onSelect={value => setFilter('type', value)}
					/>
				</div>
			</AdminToolbar>

			<AdminTable
				sort={sort}
				onSort={setSort}
				columns={columns}
				data={promoCodes}
				keyExtractor={code => code._id}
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
				promoCode={editingCode}
				vehicleOptions={vehicleOptions}
				isLoading={isSaving}
				onSubmit={values =>
					editingCode
						? updatePromoCode(editingCode._id, values, () =>
								setFormTarget(null),
							)
						: createPromoCode(values, () => setFormTarget(null))
				}
			/>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete promo code'
				description={
					deleteTarget
						? `${deleteTarget.code} will be permanently deleted. It has not been used yet, so no booking is affected.`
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
