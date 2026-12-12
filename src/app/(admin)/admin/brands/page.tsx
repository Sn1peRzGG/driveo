'use client'

import Pagination from '@/src/components/ui/Pagination'
import { useAdminBrands } from '@/src/hooks/admin/useAdminBrands'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import { formatDate } from '@/src/lib/format'
import type { AdminBrand } from '@/src/types/adminCatalog'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AdminButton from '../_components/AdminButton'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import BrandFormModal from '../_components/BrandFormModal'
import ConfirmDialog from '../_components/ConfirmDialog'
import RowActions from '../_components/RowActions'

export default function AdminBrandsPage() {
	const {
		brands,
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
		createBrand,
		updateBrand,
		deleteBrand,
	} = useAdminBrands()

	const [formTarget, setFormTarget] = useState<AdminBrand | 'create' | null>(
		null,
	)
	const [deleteTarget, setDeleteTarget] = useState<AdminBrand | null>(null)

	const editingBrand = formTarget && formTarget !== 'create' ? formTarget : null

	const columns: Column<AdminBrand>[] = [
		{
			header: 'Brand',
			sortKey: 'brand',
			accessor: brand => (
				<span className='font-semibold text-text-main'>{brand.name}</span>
			),
		},
		{
			header: 'Models',
			sortKey: 'models',
			accessor: brand => (
				<span className='text-text-main'>{getStats(brand._id).models}</span>
			),
		},
		{
			header: 'Vehicles',
			sortKey: 'vehicles',
			accessor: brand => (
				<span className='text-text-main'>{getStats(brand._id).vehicles}</span>
			),
		},
		{
			header: 'Created',
			sortKey: 'created',
			accessor: brand => (
				<span className='whitespace-nowrap text-text-muted'>
					{formatDate(brand.createdAt)}
				</span>
			),
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: brand => {
				const { models, vehicles } = getStats(brand._id)
				const isUsed = models > 0 || vehicles > 0

				return (
					<RowActions
						actions={[
							{
								label: 'Edit brand',
								icon: Pencil,
								onClick: () => setFormTarget(brand),
							},
							{
								label: isUsed
									? 'Remove its models and vehicles first'
									: 'Delete brand',
								icon: Trash2,
								variant: 'danger',
								disabled: isUsed,
								onClick: () => setDeleteTarget(brand),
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
				title='Brands'
				description='Manufacturers that models and vehicles belong to.'
				total={total}
				actions={
					<AdminButton
						icon={<Plus size={16} />}
						onClick={() => setFormTarget('create')}
					>
						Add brand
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
				data={brands}
				keyExtractor={brand => brand._id}
				emptyMessage={isLoading ? 'Loading brands...' : 'No brands found.'}
			/>

			<Pagination
				currentPage={page}
				totalPages={pages}
				onPageChange={setPage}
				limit={limit}
				onLimitChange={setLimit}
				limitOptions={ADMIN_LIMIT_OPTIONS}
			/>

			<BrandFormModal
				isOpen={formTarget !== null}
				onClose={() => setFormTarget(null)}
				brand={editingBrand}
				isLoading={isSaving}
				onSubmit={name =>
					editingBrand
						? updateBrand(editingBrand._id, name, () => setFormTarget(null))
						: createBrand(name, () => setFormTarget(null))
				}
			/>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete brand'
				description={
					deleteTarget
						? `${deleteTarget.name} will be permanently deleted. Brands that still have models or vehicles cannot be deleted.`
						: ''
				}
				confirmText='Delete brand'
				isLoading={isDeleting}
				onConfirm={() =>
					deleteTarget &&
					deleteBrand(deleteTarget._id, () => setDeleteTarget(null))
				}
			/>
		</div>
	)
}
