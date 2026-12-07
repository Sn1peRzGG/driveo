'use client'

import Pagination from '@/src/components/ui/Pagination'
import {
	useAdminCities,
	type AdminCity,
} from '@/src/hooks/admin/useAdminCities'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AdminButton from '../_components/AdminButton'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import CityFormModal from '../_components/CityFormModal'
import ConfirmDialog from '../_components/ConfirmDialog'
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
			accessor: city => (
				<div>
					<p className='font-semibold text-text-main'>{city.name}</p>
					<p className='text-xs text-text-subtle'>{city._id}</p>
				</div>
			),
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: city => (
				<RowActions
					actions={[
						{
							label: 'Edit city',
							icon: Pencil,
							onClick: () => setFormTarget(city),
						},
						{
							label: 'Delete city',
							icon: Trash2,
							variant: 'danger',
							onClick: () => setDeleteTarget(city),
						},
					]}
				/>
			),
		},
	]

	return (
		<div className='space-y-6 p-6'>
			<AdminPageHeader
				title='Cities'
				description='Manage service locations and rental hubs.'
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
				<div className='w-full lg:max-w-sm'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder='Search by city name or ID'
					/>
				</div>
			</AdminToolbar>

			<AdminTable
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

			<CityFormModal
				isOpen={formTarget !== null}
				onClose={() => setFormTarget(null)}
				city={editingCity}
				isLoading={isSaving}
				onSubmit={values =>
					editingCity
						? updateCity(editingCity._id, values, () => setFormTarget(null))
						: createCity(values, () => setFormTarget(null))
				}
			/>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete city'
				description={
					deleteTarget
						? `${deleteTarget.name} will be permanently removed.`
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
