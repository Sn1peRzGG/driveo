'use client'

import { ROLE_CONFIG } from '@/constants/roleConfig'
import Pagination from '@/src/components/ui/Pagination'
import UpdateModal from '@/src/components/ui/UpdateModal'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import {
	USER_ROLES,
	getUserFullName,
	useAdminUsers,
	type AdminUser,
} from '@/src/hooks/admin/useAdminUsers'
import { useUser } from '@/src/hooks/useUser'
import { formatDate, formatDateTime } from '@/src/lib/format'
import type { UserRole } from '@/src/types/user'
import { Eye, Pencil, ShieldCheck, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { RoleBadge } from '../_components/AdminBadges'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import ConfirmDialog from '../_components/ConfirmDialog'
import DetailsModal, { type DetailItem } from '../_components/DetailsModal'
import FilterTabs from '../_components/FilterTabs'
import RowActions from '../_components/RowActions'
import SelectDialog from '../_components/SelectDialog'
import UserAvatar from '../_components/UserAvatar'

type RoleFilter = UserRole | 'ALL'

const buildDetails = (user: AdminUser): DetailItem[] => [
	{ label: 'User ID', value: user._id, wide: true },
	{ label: 'Name', value: getUserFullName(user) },
	{ label: 'Role', value: <RoleBadge role={user.role} /> },
	{ label: 'Email', value: user.email },
	{ label: 'Phone', value: user.phoneNumber },
	{ label: 'Birth date', value: formatDate(user.birthDate) },
	{ label: 'City', value: user.city },
	{ label: 'Saved vehicles', value: user.savedCount ?? 0 },
	{ label: 'Registered', value: formatDateTime(user.createdAt) },
]

export default function AdminUsersPage() {
	const { data: currentUser } = useUser()

	const {
		users,
		total,
		page,
		pages,
		limit,
		search,
		filters,
		hasActiveFilters,
		roleCounts,
		permissions,
		isLoading,
		isUpdating,
		isChangingRole,
		isDeleting,
		setSearch,
		setFilter,
		setPage,
		setLimit,
		resetFilters,
		sort,
		setSort,
		updateUser,
		changeRole,
		deleteUser,
	} = useAdminUsers(currentUser)

	const [viewTarget, setViewTarget] = useState<AdminUser | null>(null)
	const [editTarget, setEditTarget] = useState<AdminUser | null>(null)
	const [roleTarget, setRoleTarget] = useState<AdminUser | null>(null)
	const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null)

	const tabs: { value: RoleFilter; label: string; count: number }[] = [
		{ value: 'ALL', label: 'All', count: roleCounts.ALL || 0 },
		...USER_ROLES.map(role => ({
			value: role,
			label: ROLE_CONFIG[role].label,
			count: roleCounts[role] || 0,
		})),
	]

	const columns: Column<AdminUser>[] = [
		{
			header: 'User',
			sortKey: 'user',
			accessor: user => (
				<div className='flex items-center gap-3'>
					<UserAvatar name={getUserFullName(user)} src={user.avatarUrl} />
					<div className='min-w-0'>
						<p
							className={`truncate ${ROLE_CONFIG[user.role]?.nameColor ?? 'text-text-main font-semibold'}`}
						>
							{getUserFullName(user)}
							{permissions.isSelf(user) && (
								<span className='ml-2 text-xs font-medium text-text-subtle'>
									You
								</span>
							)}
						</p>
						<p className='truncate text-xs text-text-subtle'>{user.email}</p>
					</div>
				</div>
			),
		},
		{
			header: 'Phone',
			sortKey: 'phone',
			accessor: user => (
				<span className='whitespace-nowrap text-text-main'>
					{user.phoneNumber}
				</span>
			),
		},
		{
			header: 'City',
			sortKey: 'city',
			accessor: user => (
				<span className='text-text-main'>{user.city || '—'}</span>
			),
		},
		{
			header: 'Role',
			sortKey: 'role',
			accessor: user => <RoleBadge role={user.role} />,
		},
		{
			header: 'Registered',
			sortKey: 'registered',
			accessor: user => (
				<span className='whitespace-nowrap text-text-muted'>
					{formatDate(user.createdAt)}
				</span>
			),
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: user => (
				<RowActions
					actions={[
						{
							label: 'View details',
							icon: Eye,
							onClick: () => setViewTarget(user),
						},
						{
							label: 'Edit user',
							icon: Pencil,
							onClick: () => setEditTarget(user),
							hidden: !permissions.canEdit(user),
						},
						{
							label: 'Change role',
							icon: ShieldCheck,
							onClick: () => setRoleTarget(user),
							hidden: permissions.getRoleOptions(user).length === 0,
						},
						{
							label: 'Delete user',
							icon: Trash2,
							variant: 'danger',
							onClick: () => setDeleteTarget(user),
							hidden: !permissions.canDelete(user),
						},
					]}
				/>
			),
		},
	]

	return (
		<div className='space-y-6 p-6'>
			<AdminPageHeader
				title='Users'
				description='Manage accounts, profile details and access levels.'
				total={total}
			/>

			<FilterTabs
				tabs={tabs}
				active={(filters.role === 'all' ? 'ALL' : filters.role) as RoleFilter}
				onChange={value => setFilter('role', value === 'ALL' ? 'all' : value)}
			/>

			<AdminToolbar onReset={resetFilters} canReset={hasActiveFilters}>
				<div className='w-full lg:max-w-md'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder='Search by name, email, phone, city or ID'
					/>
				</div>
			</AdminToolbar>

			<AdminTable
				sort={sort}
				onSort={setSort}
				columns={columns}
				data={users}
				keyExtractor={user => user._id}
				emptyMessage={isLoading ? 'Loading users...' : 'No users found.'}
			/>

			<Pagination
				currentPage={page}
				totalPages={pages}
				onPageChange={setPage}
				limit={limit}
				onLimitChange={setLimit}
				limitOptions={ADMIN_LIMIT_OPTIONS}
			/>

			<DetailsModal
				isOpen={!!viewTarget}
				onClose={() => setViewTarget(null)}
				title={viewTarget ? getUserFullName(viewTarget) : 'User'}
				items={viewTarget ? buildDetails(viewTarget) : []}
			/>

			<UpdateModal
				isOpen={!!editTarget}
				onClose={() => setEditTarget(null)}
				title='Edit user'
				isLoading={isUpdating}
				initialData={
					editTarget
						? {
								firstName: editTarget.firstName,
								lastName: editTarget.lastName,
								email: editTarget.email,
								birthDate: editTarget.birthDate,
								phoneNumber: editTarget.phoneNumber,
								city: editTarget.city,
								imageUrl: editTarget.avatarUrl,
							}
						: null
				}
				onConfirm={values =>
					editTarget &&
					updateUser(editTarget._id, values, () => setEditTarget(null))
				}
			/>

			<SelectDialog
				isOpen={!!roleTarget}
				onClose={() => setRoleTarget(null)}
				title='Change role'
				description={
					roleTarget
						? `Choose a new access level for ${getUserFullName(roleTarget)}.`
						: undefined
				}
				fieldLabel='Role'
				options={
					roleTarget
						? permissions.getRoleOptions(roleTarget).map(role => ({
								label: ROLE_CONFIG[role].label,
								value: role,
							}))
						: []
				}
				initialValue={roleTarget?.role}
				confirmText='Update role'
				isLoading={isChangingRole}
				onConfirm={role =>
					roleTarget &&
					changeRole(roleTarget._id, role as UserRole, () =>
						setRoleTarget(null),
					)
				}
			/>

			<ConfirmDialog
				isOpen={!!deleteTarget}
				onClose={() => setDeleteTarget(null)}
				title='Delete user'
				description={
					deleteTarget
						? `${getUserFullName(deleteTarget)} (${deleteTarget.email}) will be permanently deleted together with their profile image and saved vehicles.`
						: ''
				}
				confirmText='Delete user'
				isLoading={isDeleting}
				onConfirm={() =>
					deleteTarget &&
					deleteUser(deleteTarget._id, () => setDeleteTarget(null))
				}
			/>
		</div>
	)
}
