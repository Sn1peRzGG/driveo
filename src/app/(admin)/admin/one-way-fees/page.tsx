'use client'

import DropdownInput from '@/src/components/ui/DropdownInput'
import Pagination from '@/src/components/ui/Pagination'
import { useAdminOneWayFees } from '@/src/hooks/admin/useAdminOneWayFees'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import { formatCurrency, formatDate } from '@/src/lib/format'
import type { AdminOneWayFee } from '@/src/types/adminCatalog'
import { ArrowRight, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AdminButton from '../_components/AdminButton'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import ConfirmDialog from '../_components/ConfirmDialog'
import OneWayFeeFormModal from '../_components/OneWayFeeFormModal'
import RowActions from '../_components/RowActions'

const routeLabel = (fee: AdminOneWayFee) =>
	`${fee.originCity?.name ?? 'Unknown'} to ${fee.destinationCity?.name ?? 'Unknown'}`

export default function AdminOneWayFeesPage() {
	const {
		fees,
		total,
		page,
		pages,
		limit,
		search,
		filters,
		hasActiveFilters,
		cityOptions,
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
		createFee,
		updateFee,
		deleteFee,
	} = useAdminOneWayFees()

	const [formTarget, setFormTarget] = useState<
		AdminOneWayFee | 'create' | null
	>(null)
	const [deleteTarget, setDeleteTarget] = useState<AdminOneWayFee | null>(null)

	const editingFee = formTarget && formTarget !== 'create' ? formTarget : null

	const columns: Column<AdminOneWayFee>[] = [
		{
			header: 'Route',
			sortKey: 'route',
			accessor: fee => (
				<div className='flex items-center gap-2 font-semibold text-text-main'>
					<span>{fee.originCity?.name ?? 'Unknown'}</span>
					<ArrowRight size={14} className='text-text-subtle' />
					<span>{fee.destinationCity?.name ?? 'Unknown'}</span>
				</div>
			),
		},
		{
			header: 'Fee',
			sortKey: 'fee',
			accessor: fee => (
				<span className='whitespace-nowrap font-semibold text-text-main'>
					{formatCurrency(fee.fee)}
				</span>
			),
		},
		{
			header: 'Updated',
			sortKey: 'updated',
			accessor: fee => (
				<span className='whitespace-nowrap text-text-muted'>
					{formatDate(fee.updatedAt)}
				</span>
			),
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: fee => (
				<RowActions
					actions={[
						{
							label: 'Edit fee',
							icon: Pencil,
							onClick: () => setFormTarget(fee),
						},
						{
							label: 'Delete fee',
							icon: Trash2,
							variant: 'danger',
							onClick: () => setDeleteTarget(fee),
						},
					]}
				/>
			),
		},
	]

	return (
		<div className='space-y-6 p-6'>
			<AdminPageHeader
				title='One-Way Fees'
				description='Extra charge when a vehicle is returned in a different city.'
				total={total}
				actions={
					<AdminButton
						icon={<Plus size={16} />}
						onClick={() => setFormTarget('create')}
					>
						Add fee
					</AdminButton>
				}
			/>

			<AdminToolbar onReset={resetFilters} canReset={hasActiveFilters}>
				<div className='w-full lg:max-w-sm'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder='Search by city'
					/>
				</div>
				<div className='grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:w-auto'>
					<div className='lg:w-48'>
						<DropdownInput
							label='From'
							options={[{ label: 'Any origin', value: 'all' }, ...cityOptions]}
							selected={filters.origin}
							onSelect={value => setFilter('origin', value)}
						/>
					</div>
					<div className='lg:w-48'>
						<DropdownInput
							label='To'
							options={[
								{ label: 'Any destination', value: 'all' },
								...cityOptions,
							]}
							selected={filters.destination}
							onSelect={value => setFilter('destination', value)}
						/>
					</div>
				</div>
			</AdminToolbar>

			<AdminTable
				sort={sort}
				onSort={setSort}
				columns={columns}
				data={fees}
				keyExtractor={fee => fee._id}
				emptyMessage={isLoading ? 'Loading fees...' : 'No one-way fees found.'}
			/>

			<Pagination
				currentPage={page}
				totalPages={pages}
				onPageChange={setPage}
				limit={limit}
				onLimitChange={setLimit}
				limitOptions={ADMIN_LIMIT_OPTIONS}
			/>

			<OneWayFeeFormModal
				isOpen={formTarget !== null}
				onClose={() => setFormTarget(null)}
				cityOptions={cityOptions}
				fee={editingFee}
				isLoading={isSaving}
				onSubmit={values =>
					editingFee
						? updateFee(editingFee._id, values.fee, () => setFormTarget(null))
						: createFee(values, () => setFormTarget(null))
				}
			/>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete one-way fee'
				description={
					deleteTarget
						? `The fee for ${routeLabel(deleteTarget)} will be removed. Customers cannot book this route until a new fee is added.`
						: ''
				}
				confirmText='Delete fee'
				isLoading={isDeleting}
				onConfirm={() =>
					deleteTarget &&
					deleteFee(deleteTarget._id, () => setDeleteTarget(null))
				}
			/>
		</div>
	)
}
