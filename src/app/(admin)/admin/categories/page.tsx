'use client'

import Pagination from '@/src/components/ui/Pagination'
import {
	useAdminCategories,
	type AdminCategory,
} from '@/src/hooks/admin/useAdminCategories'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import { BASE_URL } from '@/src/lib/api'
import { formatDate } from '@/src/lib/format'
import { FolderTree, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AdminButton from '../_components/AdminButton'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import CategoryFormModal from '../_components/CategoryFormModal'
import ConfirmDialog from '../_components/ConfirmDialog'
import RowActions from '../_components/RowActions'
import Image from 'next/image'

export default function AdminCategoriesPage() {
	const {
		categories,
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
		createCategory,
		updateCategory,
		deleteCategory,
	} = useAdminCategories()

	const [formTarget, setFormTarget] = useState<AdminCategory | 'create' | null>(
		null,
	)
	const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null)

	const editingCategory =
		formTarget && formTarget !== 'create' ? formTarget : null

	const columns: Column<AdminCategory>[] = [
		{
			header: 'Category',
			sortKey: 'category',
			accessor: category => (
				<div className='flex items-center gap-3'>
					<div className='flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-main bg-main-bg text-text-subtle'>
						{category.imageUrl ? (
							<Image
								src={`${BASE_URL}${category.imageUrl}`}
								alt={category.name}
								width={96}
								height={96}
								className='h-full w-full object-contain'
								sizes='6rem'
							/>
						) : (
							<FolderTree size={18} />
						)}
					</div>
					<p className='truncate font-semibold text-text-main'>
						{category.name}
					</p>
				</div>
			),
		},
		{
			header: 'Vehicles',
			sortKey: 'vehicles',
			accessor: category => (
				<span className='text-text-main'>{category.count ?? 0}</span>
			),
		},
		{
			header: 'Created',
			sortKey: 'created',
			accessor: category => (
				<span className='whitespace-nowrap text-text-muted'>
					{formatDate(category.createdAt)}
				</span>
			),
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: category => (
				<RowActions
					actions={[
						{
							label: 'Edit category',
							icon: Pencil,
							onClick: () => setFormTarget(category),
						},
						{
							label:
								category.count > 0
									? 'Reassign vehicles before deleting'
									: 'Delete category',
							icon: Trash2,
							variant: 'danger',
							disabled: category.count > 0,
							onClick: () => setDeleteTarget(category),
						},
					]}
				/>
			),
		},
	]

	return (
		<div className='space-y-6 p-6'>
			<AdminPageHeader
				title='Categories'
				description='Group vehicles into categories shown on the website.'
				total={total}
				actions={
					<AdminButton
						icon={<Plus size={16} />}
						onClick={() => setFormTarget('create')}
					>
						Add category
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
				data={categories}
				keyExtractor={category => category._id}
				emptyMessage={
					isLoading ? 'Loading categories...' : 'No categories found.'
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

			<CategoryFormModal
				isOpen={formTarget !== null}
				onClose={() => setFormTarget(null)}
				category={editingCategory}
				isLoading={isSaving}
				onSubmit={values =>
					editingCategory
						? updateCategory(editingCategory._id, values, () =>
								setFormTarget(null),
							)
						: createCategory(values, () => setFormTarget(null))
				}
			/>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete category'
				description={
					deleteTarget
						? `${deleteTarget.name} and its image will be permanently deleted. Categories assigned to active vehicles cannot be deleted.`
						: ''
				}
				confirmText='Delete category'
				isLoading={isDeleting}
				onConfirm={() =>
					deleteTarget &&
					deleteCategory(deleteTarget._id, () => setDeleteTarget(null))
				}
			/>
		</div>
	)
}
