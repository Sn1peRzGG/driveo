'use client'

import DropdownInput from '@/src/components/ui/DropdownInput'
import Pagination from '@/src/components/ui/Pagination'
import {
	useAdminOneWayFees,
	type AdminOneWayFee,
} from '@/src/hooks/admin/useAdminOneWayFees'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import api from '@/src/lib/api'
import { formatCurrency } from '@/src/lib/format'
import { useQuery } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AdminButton from '../_components/AdminButton'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import ConfirmDialog from '../_components/ConfirmDialog'
import OneWayFeeFormModal from '../_components/OneWayFeeFormModal'
import RowActions from '../_components/RowActions'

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
		isLoading,
		isSaving,
		isDeleting,
		setSearch,
		setFilter,
		setPage,
		setLimit,
		resetFilters,
		createFee,
		updateFee,
		deleteFee,
	} = useAdminOneWayFees()

	const { data: cities = [] } = useQuery<{ _id: string; name: string }[]>({
		queryKey: ['admin', 'lookups', 'cities'],
		queryFn: async () => (await api.get('/cities')).data.data,
	})

	const [formTarget, setFormTarget] = useState<
		AdminOneWayFee | 'create' | null
	>(null)
	const [deleteTarget, setDeleteTarget] = useState<AdminOneWayFee | null>(null)

	const editingFee = formTarget && formTarget !== 'create' ? formTarget : null

	const cityOptions = cities.map(city => ({
		label: city.name,
		value: city._id,
	}))

	const columns: Column<AdminOneWayFee>[] = [
		{
			header: 'Origin city',
			accessor: fee => (
				<span className='font-semibold text-text-main'>
					{fee.originCity?.name ?? '-'}
				</span>
			),
		},
		{
			header: 'Destination city',
			accessor: fee => (
				<span className='font-semibold text-text-main'>
					{fee.destinationCity?.name ?? '-'}
				</span>
			),
		},
		{
			header: 'Fee',
			accessor: fee => (
				<span className='font-semibold text-text-main'>
					{formatCurrency(fee.fee)}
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
				title='One-way Fees'
				description='Configure inter-city drop-off fees.'
				total={total}
				actions={
					<AdminButton
						icon={<Plus size={16} />}
						onClick={() => setFormTarget('create')}
					>
						Add one-way fee
					</AdminButton>
				}
			/>

			<AdminToolbar onReset={resetFilters} canReset={hasActiveFilters}>
				<div className='w-full lg:max-w-sm'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder='Search by origin or destination city'
					/>
				</div>
				<div className='grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:w-auto'>
					<div className='lg:w-48'>
						<DropdownInput
							portal
							label='Origin city'
							options={[{ label: 'All Origins', value: 'all' }, ...cityOptions]}
							selected={filters.originCity}
							onSelect={value => setFilter('originCity', value)}
						/>
					</div>
					<div className='lg:w-48'>
						<DropdownInput
							portal
							label='Destination city'
							options={[
								{ label: 'All Destinations', value: 'all' },
								...cityOptions,
							]}
							selected={filters.destinationCity}
							onSelect={value => setFilter('destinationCity', value)}
						/>
					</div>
				</div>
			</AdminToolbar>

			<AdminTable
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
				fee={editingFee}
				cities={cities}
				isLoading={isSaving}
				onSubmit={values =>
					editingFee
						? updateFee(editingFee._id, values, () => setFormTarget(null))
						: createFee(values, () => setFormTarget(null))
				}
			/>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete one-way fee'
				description={
					deleteTarget
						? `The fee between ${deleteTarget.originCity?.name} and ${deleteTarget.destinationCity?.name} will be permanently removed.`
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
