'use client'

import DropdownInput from '@/src/components/ui/DropdownInput'
import Pagination from '@/src/components/ui/Pagination'
import { useAdminModels } from '@/src/hooks/admin/useAdminModels'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import { formatDate } from '@/src/lib/format'
import type { AdminModel } from '@/src/types/adminCatalog'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AdminButton from '../_components/AdminButton'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import ConfirmDialog from '../_components/ConfirmDialog'
import ModelFormModal from '../_components/ModelFormModal'
import RowActions from '../_components/RowActions'

export default function AdminModelsPage() {
	const {
		models,
		total,
		page,
		pages,
		limit,
		search,
		filters,
		hasActiveFilters,
		brandOptions,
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
		getBrandName,
		getVehicleCount,
		createModel,
		updateModel,
		deleteModel,
	} = useAdminModels()

	const [formTarget, setFormTarget] = useState<AdminModel | 'create' | null>(
		null,
	)
	const [deleteTarget, setDeleteTarget] = useState<AdminModel | null>(null)

	const editingModel = formTarget && formTarget !== 'create' ? formTarget : null

	const columns: Column<AdminModel>[] = [
		{
			header: 'Model',
			sortKey: 'model',
			accessor: model => (
				<span className='font-semibold text-text-main'>{model.name}</span>
			),
		},
		{
			header: 'Brand',
			sortKey: 'brand',
			accessor: model => (
				<span className='text-text-main'>{getBrandName(model) || '—'}</span>
			),
		},
		{
			header: 'Vehicles',
			sortKey: 'vehicles',
			accessor: model => (
				<span className='text-text-main'>{getVehicleCount(model._id)}</span>
			),
		},
		{
			header: 'Created',
			sortKey: 'created',
			accessor: model => (
				<span className='whitespace-nowrap text-text-muted'>
					{formatDate(model.createdAt)}
				</span>
			),
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: model => {
				const isUsed = getVehicleCount(model._id) > 0

				return (
					<RowActions
						actions={[
							{
								label: 'Edit model',
								icon: Pencil,
								onClick: () => setFormTarget(model),
							},
							{
								label: isUsed ? 'Remove its vehicles first' : 'Delete model',
								icon: Trash2,
								variant: 'danger',
								disabled: isUsed,
								onClick: () => setDeleteTarget(model),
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
				title='Models'
				description='Car models, each belonging to one brand.'
				total={total}
				actions={
					<AdminButton
						icon={<Plus size={16} />}
						onClick={() => setFormTarget('create')}
					>
						Add model
					</AdminButton>
				}
			/>

			<AdminToolbar onReset={resetFilters} canReset={hasActiveFilters}>
				<div className='w-full lg:max-w-md'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder='Search by model, brand or ID'
					/>
				</div>
				<div className='w-full lg:w-56'>
					<DropdownInput
						label='Brand'
						options={[{ label: 'All Brands', value: 'all' }, ...brandOptions]}
						selected={filters.brand}
						onSelect={value => setFilter('brand', value)}
					/>
				</div>
			</AdminToolbar>

			<AdminTable
				sort={sort}
				onSort={setSort}
				columns={columns}
				data={models}
				keyExtractor={model => model._id}
				emptyMessage={isLoading ? 'Loading models...' : 'No models found.'}
			/>

			<Pagination
				currentPage={page}
				totalPages={pages}
				onPageChange={setPage}
				limit={limit}
				onLimitChange={setLimit}
				limitOptions={ADMIN_LIMIT_OPTIONS}
			/>

			<ModelFormModal
				isOpen={formTarget !== null}
				onClose={() => setFormTarget(null)}
				model={editingModel}
				brandOptions={brandOptions}
				brandLocked={!!editingModel && getVehicleCount(editingModel._id) > 0}
				defaultBrand={filters.brand === 'all' ? '' : filters.brand}
				isLoading={isSaving}
				onSubmit={values =>
					editingModel
						? updateModel(editingModel._id, values, () => setFormTarget(null))
						: createModel(values, () => setFormTarget(null))
				}
			/>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete model'
				description={
					deleteTarget
						? `${deleteTarget.name} will be permanently deleted. Models used by vehicles cannot be deleted.`
						: ''
				}
				confirmText='Delete model'
				isLoading={isDeleting}
				onConfirm={() =>
					deleteTarget &&
					deleteModel(deleteTarget._id, () => setDeleteTarget(null))
				}
			/>
		</div>
	)
}
