'use client'

import Pagination from '@/src/components/ui/Pagination'
import {
	useAdminContacts,
	type AdminContact,
} from '@/src/hooks/admin/useAdminContacts'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import { formatDateTime } from '@/src/lib/format'
import { Eye, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import AdminButton from '../_components/AdminButton'
import AdminPageHeader from '../_components/AdminPageHeader'
import AdminSearchInput from '../_components/AdminSearchInput'
import { AdminTable, type Column } from '../_components/AdminTable'
import AdminToolbar from '../_components/AdminToolbar'
import DetailsModal, { type DetailItem } from '../_components/DetailsModal'
import RowActions from '../_components/RowActions'

const buildDetails = (contact: AdminContact): DetailItem[] => [
	{ label: 'Received', value: formatDateTime(contact.createdAt) },
	{ label: 'Name', value: contact.name },
	{
		label: 'Email',
		value: (
			<a
				href={`mailto:${contact.email}?subject=${encodeURIComponent(`Re: ${contact.subject}`)}`}
				className='text-primary hover:underline'
			>
				{contact.email}
			</a>
		),
	},
	{ label: 'Subject', value: contact.subject },
	{
		label: 'Message',
		value: <p className='whitespace-pre-wrap'>{contact.message}</p>,
		wide: true,
	},
	{ label: 'Message ID', value: contact._id, wide: true },
]

export default function AdminContactsPage() {
	const {
		contacts,
		total,
		page,
		pages,
		limit,
		search,
		hasActiveFilters,
		isLoading,
		isFetching,
		setSearch,
		setPage,
		setLimit,
		resetFilters,
		sort,
		setSort,
		refresh,
	} = useAdminContacts()

	const [viewTarget, setViewTarget] = useState<AdminContact | null>(null)

	const columns: Column<AdminContact>[] = [
		{
			header: 'Received',
			sortKey: 'received',
			accessor: contact => (
				<span className='whitespace-nowrap text-text-muted'>
					{formatDateTime(contact.createdAt)}
				</span>
			),
		},
		{
			header: 'From',
			sortKey: 'from',
			accessor: contact => (
				<div className='min-w-0'>
					<p className='truncate font-semibold text-text-main'>
						{contact.name}
					</p>
					<p className='truncate text-xs text-text-subtle'>{contact.email}</p>
				</div>
			),
		},
		{
			header: 'Subject',
			sortKey: 'subject',
			accessor: contact => (
				<span className='text-text-main'>{contact.subject}</span>
			),
		},
		{
			header: 'Message',
			sortKey: 'message',
			accessor: contact => (
				<p
					className='max-w-md truncate text-text-muted'
					title={contact.message}
				>
					{contact.message}
				</p>
			),
		},
		{
			header: 'Actions',
			className: 'text-right',
			accessor: contact => (
				<RowActions
					actions={[
						{
							label: 'Read message',
							icon: Eye,
							onClick: () => setViewTarget(contact),
						},
					]}
				/>
			),
		},
	]

	return (
		<div className='space-y-6 p-6'>
			<AdminPageHeader
				title='Contacts'
				description='Messages sent through the website contact form.'
				total={total}
				actions={
					<AdminButton
						variant='secondary'
						icon={
							<RefreshCw
								size={14}
								className={isFetching ? 'animate-spin' : ''}
							/>
						}
						onClick={() => refresh()}
					>
						Refresh
					</AdminButton>
				}
			/>

			<AdminToolbar onReset={resetFilters} canReset={hasActiveFilters}>
				<div className='w-full lg:max-w-md'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder='Search by name, email, subject or message'
					/>
				</div>
			</AdminToolbar>

			<AdminTable
				sort={sort}
				onSort={setSort}
				columns={columns}
				data={contacts}
				keyExtractor={contact => contact._id}
				emptyMessage={isLoading ? 'Loading messages...' : 'No messages found.'}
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
				title={viewTarget?.subject ?? 'Message'}
				items={viewTarget ? buildDetails(viewTarget) : []}
			/>
		</div>
	)
}
