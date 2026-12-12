'use client'

import Pagination from '@/src/components/ui/Pagination'
import { useAdminCities } from '@/src/hooks/admin/useAdminCities'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import { formatDate } from '@/src/lib/format'
import type { AdminCity } from '@/src/types/adminCatalog'
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AdminButton from '../_components/AdminButton'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import ConfirmDialog from '../_components/ConfirmDialog'
import NameFormModal from '../_components/NameFormModal'
import RowActions from '../_components/RowActions'

export default function AdminCitiesPage() {
	const {
		cities,
		total,
		page,
		pages,
		limit,
		search,
		hasActiveFilters,
		isLoading,
		isSaving,
		isDeleting,
		setSearch,
		setPage,
		setLimit,
		resetFilters,
		sort,
		setSort,
		getStats,
		createCity,
		updateCity,
		deleteCity,
	} = useAdminCities()

	const [formTarget, setFormTarget] = useState<AdminCity | 'create' | null>(
		null,
	)
	const [deleteTarget, setDeleteTarget] = useState<AdminCity | null>(null)

	const editingCity = formTarget && formTarget !== 'create' ? formTarget : null

	const columns: Column<AdminCity>[] = [
		{
			header: 'City',
			sortKey: 'city',
			accessor: city => (
				<span className='font-semibold text-text-main'>{city.name}</span>
			),
		},
		{
			header: 'Vehicles',
			sortKey: 'vehicles',
			accessor: city => (
				<span className='text-text-main'>{getStats(city._id).vehicles}</span>
			),
		},
		{
			header: 'One-way routes',
			sortKey: 'routes',
			accessor: city => (
				<span className='text-text-main'>{getStats(city._id).routes}</span>
			),
		},
		{
			header: 'Created',
			sortKey: 'created',
			accessor: city => (
				<span className='whitespace-nowrap text-text-muted'>
					{formatDate(city.createdAt)}
				</span>
			),
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: city => {
				const { vehicles, routes } = getStats(city._id)
				const isUsed = vehicles > 0 || routes > 0

				return (
					<RowActions
						actions={[
							{
								label: 'Edit city',
								icon: Pencil,
								onClick: () => setFormTarget(city),
							},
							{
								label: isUsed
									? 'Remove its vehicles and routes first'
									: 'Delete city',
								icon: Trash2,
								variant: 'danger',
								disabled: isUsed,
								onClick: () => setDeleteTarget(city),
							},
						]}
					/>
				)
			},
		},
	]

	return (
		<div className='space-y-6 p-6'>
			<AdminPageHeader
				title='Cities'
				description='Pickup and return locations for vehicles and bookings.'
				total={total}
				actions={
					<AdminButton
						icon={<Plus size={16} />}
						onClick={() => setFormTarget('create')}
					>
						Add city
					</AdminButton>
				}
			/>

			<AdminToolbar onReset={resetFilters} canReset={hasActiveFilters}>
				<div className='w-full lg:max-w-md'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder='Search by name or ID'
					/>
				</div>
			</AdminToolbar>

			<AdminTable
				sort={sort}
				onSort={setSort}
				columns={columns}
				data={cities}
				keyExtractor={city => city._id}
				emptyMessage={isLoading ? 'Loading cities...' : 'No cities found.'}
			/>

			<Pagination
				currentPage={page}
				totalPages={pages}
				onPageChange={setPage}
				limit={limit}
				onLimitChange={setLimit}
				limitOptions={ADMIN_LIMIT_OPTIONS}
			/>

			<NameFormModal
				isOpen={formTarget !== null}
				onClose={() => setFormTarget(null)}
				title={editingCity ? 'Edit city' : 'Add city'}
				submitText={editingCity ? 'Save changes' : 'Create city'}
				icon={<MapPin size={20} />}
				placeholder='Berlin'
				initialName={editingCity?.name}
				isLoading={isSaving}
				onSubmit={name =>
					editingCity
						? updateCity(editingCity._id, name, () => setFormTarget(null))
						: createCity(name, () => setFormTarget(null))
				}
			/>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete city'
				description={
					deleteTarget
						? `${deleteTarget.name} will be permanently deleted. Cities used by vehicles, bookings or one-way fees cannot be deleted.`
						: ''
				}
				confirmText='Delete city'
				isLoading={isDeleting}
				onConfirm={() =>
					deleteTarget &&
					deleteCity(deleteTarget._id, () => setDeleteTarget(null))
				}
			/>
		</div>
	)
}
