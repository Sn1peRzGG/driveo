'use client'

import DropdownInput from '@/src/components/ui/DropdownInput'
import Pagination from '@/src/components/ui/Pagination'
import { useAdminLogs } from '@/src/hooks/admin/useAdminLogs'
import { ADMIN_LIMIT_OPTIONS } from '@/src/hooks/admin/useAdminTable'
import { formatDateTimeSeconds } from '@/src/lib/format'
import {
	LOG_EVENTS,
	type AdminLog,
	type GlobalLog,
	type LogEntry,
	type LogKind,
} from '@/src/types/logs'
import type { UserRole } from '@/src/types/user'
import { Eye, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { RoleBadge } from './AdminBadges'
import AdminButton from './AdminButton'
import AdminPageHeader from './AdminPageHeader'
import AdminSearchInput from './AdminSearchInput'
import { AdminTable, type Column } from './AdminTable'
import AdminToolbar from './AdminToolbar'
import DetailsModal, { type DetailItem } from './DetailsModal'
import LiveIndicator from './LiveIndicator'
import {
	ActionBadge,
	EventBadge,
	LogLevelBadge,
	MethodBadge,
	ResultBadge,
	StatusCodeBadge,
} from './LogBadges'
import RowActions from './RowActions'

interface FilterConfig {
	key: string
	label: string
	allLabel: string
	options: { label: string; value: string }[]
}

const RANGE_FILTER: FilterConfig = {
	key: 'range',
	label: 'Period',
	allLabel: 'Last 7 days',
	options: [
		{ label: 'Last hour', value: 'hour' },
		{ label: 'Last 24 hours', value: 'day' },
		{ label: 'Last 3 days', value: '3days' },
	],
}

const ROLE_OPTIONS = ['USER', 'ADMIN', 'FLEET_ADMIN', 'SYSADMIN', 'OWNER'].map(
	role => ({ label: role, value: role }),
)

const FILTERS: Record<LogKind, FilterConfig[]> = {
	global: [
		{
			key: 'level',
			label: 'Level',
			allLabel: 'All Levels',
			options: ['info', 'warn', 'error'].map(value => ({
				label: value,
				value,
			})),
		},
		{
			key: 'method',
			label: 'Method',
			allLabel: 'All Methods',
			options: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'].map(value => ({
				label: value,
				value,
			})),
		},
		{
			key: 'statusClass',
			label: 'Status',
			allLabel: 'All Statuses',
			options: ['2xx', '3xx', '4xx', '5xx'].map(value => ({
				label: value,
				value,
			})),
		},
		{
			key: 'role',
			label: 'Role',
			allLabel: 'All Roles',
			options: [{ label: 'Anonymous', value: 'anonymous' }, ...ROLE_OPTIONS],
		},
		{
			key: 'event',
			label: 'Event',
			allLabel: 'All Requests',
			options: [
				{ label: 'Any event', value: 'any' },
				...LOG_EVENTS.map(event => ({
					label: event.label,
					value: event.value,
				})),
			],
		},
		RANGE_FILTER,
	],
	admin: [
		{
			key: 'action',
			label: 'Action',
			allLabel: 'All Actions',
			options: [
				'CREATE',
				'UPDATE',
				'DELETE',
				'STATUS_CHANGE',
				'ROLE_CHANGE',
			].map(value => ({
				label: value.replace(/_/g, ' '),
				value,
			})),
		},
		{
			key: 'resource',
			label: 'Resource',
			allLabel: 'All Resources',
			options: [
				'bookings',
				'users',
				'vehicles',
				'categories',
				'brands',
				'models',
				'cities',
				'one-way-fees',
				'promo-codes',
			].map(value => ({ label: value, value })),
		},
		{
			key: 'role',
			label: 'Role',
			allLabel: 'All Roles',
			options: ROLE_OPTIONS.filter(option => option.value !== 'USER'),
		},
		{
			key: 'success',
			label: 'Result',
			allLabel: 'All Results',
			options: [
				{ label: 'Success', value: 'true' },
				{ label: 'Failed', value: 'false' },
			],
		},
		RANGE_FILTER,
	],
}

const COPY: Record<
	LogKind,
	{ title: string; description: string; placeholder: string }
> = {
	global: {
		title: 'Global Logs',
		description: 'Every request handled by the API. Kept for 7 days.',
		placeholder: 'Search by path, user ID, IP or error',
	},
	admin: {
		title: 'Admin Logs',
		description:
			'Actions staff members performed in the admin panel. Kept for 7 days.',
		placeholder: 'Search by staff member, resource or ID',
	},
}

const shortId = (id?: string | null) => (id ? id.slice(0, 8) : '—')

const jsonBlock = (value: unknown) => (
	<pre className='max-h-64 overflow-auto rounded-xl border border-border-main bg-main-bg p-3 text-xs text-text-main whitespace-pre-wrap wrap-break-words'>
		{JSON.stringify(value, null, 2)}
	</pre>
)

const buildGlobalDetails = (log: GlobalLog): DetailItem[] => [
	{ label: 'Log ID', value: log._id, wide: true },
	{ label: 'Time', value: formatDateTimeSeconds(log.createdAt) },
	{ label: 'Level', value: <LogLevelBadge level={log.level} /> },
	{
		label: 'Event',
		value: log.event ? <EventBadge event={log.event} /> : undefined,
	},
	{ label: 'Event email', value: log.eventEmail },
	{ label: 'Event user ID', value: log.eventUserId },
	{ label: 'Method', value: <MethodBadge method={log.method} /> },
	{ label: 'Status', value: <StatusCodeBadge code={log.statusCode} /> },
	{ label: 'Duration', value: `${log.durationMs} ms` },
	{ label: 'Path', value: log.path, wide: true },
	{ label: 'Query', value: log.query, wide: true },
	{ label: 'User ID', value: log.userId },
	{ label: 'User role', value: log.userRole ?? 'Anonymous' },
	{ label: 'IP address', value: log.ip },
	{ label: 'User agent', value: log.userAgent, wide: true },
	{ label: 'Error', value: log.errorMessage, wide: true },
]

const buildAdminDetails = (log: AdminLog): DetailItem[] => [
	{ label: 'Log ID', value: log._id, wide: true },
	{ label: 'Time', value: formatDateTimeSeconds(log.createdAt) },
	{ label: 'Result', value: <ResultBadge success={log.success} /> },
	{ label: 'Staff member', value: log.actorName || '—' },
	{ label: 'Email', value: log.actorEmail },
	{ label: 'Role', value: <RoleBadge role={log.actorRole as UserRole} /> },
	{ label: 'Actor ID', value: log.actorId },
	{ label: 'Action', value: <ActionBadge action={log.action} /> },
	{ label: 'Resource', value: log.resource },
	{ label: 'Resource ID', value: log.resourceId },
	{ label: 'Request', value: `${log.method} ${log.path}`, wide: true },
	{ label: 'Status code', value: <StatusCodeBadge code={log.statusCode} /> },
	{ label: 'Uploaded files', value: log.fileCount },
	{ label: 'IP address', value: log.ip },
	{ label: 'Error', value: log.errorMessage, wide: true },
]

export default function LogsView({ kind }: { kind: LogKind }) {
	const {
		rows,
		total,
		page,
		pages,
		limit,
		search,
		filters,
		hasActiveFilters,
		isLive,
		connection,
		pendingCount,
		isLoading,
		isFetching,
		setIsLive,
		setSearch,
		setFilter,
		setPage,
		setLimit,
		resetFilters,
		sort,
		setSort,
		showLatest,
		refresh,
	} = useAdminLogs(kind)

	const [viewTarget, setViewTarget] = useState<LogEntry | null>(null)

	const timeColumn: Column<LogEntry> = {
		header: 'Time',
		sortKey: 'createdAt',
		accessor: log => (
			<span className='whitespace-nowrap font-mono text-xs text-text-muted'>
				{formatDateTimeSeconds(log.createdAt)}
			</span>
		),
	}

	const actionsColumn: Column<LogEntry> = {
		header: 'Details',
		className: 'text-right',
		accessor: log => (
			<RowActions
				actions={[
					{
						label: 'View details',
						icon: Eye,
						onClick: () => setViewTarget(log),
					},
				]}
			/>
		),
	}

	const globalColumns: Column<LogEntry>[] = [
		timeColumn,
		{
			header: 'Level',
			sortKey: 'level',
			accessor: log => <LogLevelBadge level={(log as GlobalLog).level} />,
		},
		{
			header: 'Event',
			sortKey: 'event',
			accessor: log => {
				const entry = log as GlobalLog
				return entry.event ? (
					<EventBadge event={entry.event} />
				) : (
					<span className='text-text-subtle'>—</span>
				)
			},
		},
		{
			header: 'Request',
			sortKey: 'path',
			accessor: log => {
				const entry = log as GlobalLog
				return (
					<div className='flex max-w-md items-center gap-2'>
						<MethodBadge method={entry.method} />
						<span className='truncate text-text-main' title={entry.path}>
							{entry.path}
						</span>
					</div>
				)
			},
		},
		{
			header: 'Status',
			sortKey: 'statusCode',
			accessor: log => <StatusCodeBadge code={(log as GlobalLog).statusCode} />,
		},
		{
			header: 'Duration',
			sortKey: 'durationMs',
			accessor: log => (
				<span className='whitespace-nowrap font-mono text-xs text-text-muted'>
					{(log as GlobalLog).durationMs} ms
				</span>
			),
		},
		{
			header: 'User',
			sortKey: 'userRole',
			accessor: log => {
				const entry = log as GlobalLog
				return entry.userRole ? (
					<div className='space-y-1'>
						<RoleBadge role={entry.userRole as UserRole} />
						<p className='font-mono text-xs text-text-subtle'>
							{shortId(entry.userId)}
						</p>
					</div>
				) : (
					<span
						className={entry.eventEmail ? 'text-text-main' : 'text-text-subtle'}
					>
						{entry.eventEmail ?? 'Anonymous'}
					</span>
				)
			},
		},
		{
			header: 'IP',
			sortKey: 'ip',
			accessor: log => (
				<span className='font-mono text-xs text-text-muted'>
					{(log as GlobalLog).ip ?? '—'}
				</span>
			),
		},
		actionsColumn,
	]

	const adminColumns: Column<LogEntry>[] = [
		timeColumn,
		{
			header: 'Staff member',
			sortKey: 'actorName',
			accessor: log => {
				const entry = log as AdminLog
				return (
					<div className='min-w-0'>
						<p className='truncate font-semibold text-text-main'>
							{entry.actorName || shortId(entry.actorId)}
						</p>
						<p className='truncate text-xs text-text-subtle'>
							{entry.actorEmail}
						</p>
					</div>
				)
			},
		},
		{
			header: 'Role',
			sortKey: 'actorRole',
			accessor: log => (
				<RoleBadge role={(log as AdminLog).actorRole as UserRole} />
			),
		},
		{
			header: 'Action',
			sortKey: 'action',
			accessor: log => <ActionBadge action={(log as AdminLog).action} />,
		},
		{
			header: 'Target',
			sortKey: 'resource',
			accessor: log => {
				const entry = log as AdminLog
				return (
					<div>
						<p className='text-text-main'>{entry.resource}</p>
						<p className='font-mono text-xs text-text-subtle'>
							{shortId(entry.resourceId)}
						</p>
					</div>
				)
			},
		},
		{
			header: 'Result',
			sortKey: 'success',
			accessor: log => {
				const entry = log as AdminLog
				return (
					<div className='flex items-center gap-2'>
						<ResultBadge success={entry.success} />
						<StatusCodeBadge code={entry.statusCode} />
					</div>
				)
			},
		},
		{
			header: 'IP',
			sortKey: 'ip',
			accessor: log => (
				<span className='font-mono text-xs text-text-muted'>
					{(log as AdminLog).ip ?? '—'}
				</span>
			),
		},
		actionsColumn,
	]

	const copy = COPY[kind]

	return (
		<div className='space-y-6 p-6'>
			<AdminPageHeader
				title={copy.title}
				description={copy.description}
				total={total}
				actions={
					<>
						<AdminButton
							variant='secondary'
							icon={
								<RefreshCw
									size={14}
									className={isFetching ? 'animate-spin' : ''}
								/>
							}
							onClick={refresh}
						>
							Refresh
						</AdminButton>
						<LiveIndicator
							isLive={isLive}
							connection={connection}
							onToggle={() => setIsLive(!isLive)}
						/>
					</>
				}
			/>

			<AdminToolbar onReset={resetFilters} canReset={hasActiveFilters}>
				<div className='w-full lg:max-w-sm'>
					<AdminSearchInput
						value={search}
						onChange={setSearch}
						placeholder={copy.placeholder}
					/>
				</div>
				<div className='grid w-full grid-cols-2 gap-3 lg:flex lg:w-auto'>
					{FILTERS[kind].map(filter => (
						<div key={filter.key} className='lg:w-40'>
							<DropdownInput
								label={filter.label}
								options={[
									{ label: filter.allLabel, value: 'all' },
									...filter.options,
								]}
								selected={filters[filter.key]}
								onSelect={value => setFilter(filter.key, value)}
							/>
						</div>
					))}
				</div>
			</AdminToolbar>

			{pendingCount > 0 && (
				<button
					type='button'
					onClick={showLatest}
					className='w-full rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/15 cursor-pointer'
				>
					{pendingCount} new {pendingCount === 1 ? 'log' : 'logs'}, show latest
				</button>
			)}

			<AdminTable
				sort={sort}
				onSort={setSort}
				columns={kind === 'global' ? globalColumns : adminColumns}
				data={rows}
				keyExtractor={log => log._id}
				emptyMessage={isLoading ? 'Loading logs...' : 'No logs found.'}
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
				title={kind === 'global' ? 'Request log' : 'Admin action'}
				items={
					viewTarget
						? kind === 'global'
							? buildGlobalDetails(viewTarget as GlobalLog)
							: buildAdminDetails(viewTarget as AdminLog)
						: []
				}
			>
				{kind === 'admin' &&
					(viewTarget as AdminLog | null)?.details !== undefined && (
						<div className='space-y-1.5'>
							<p className='text-xs font-semibold text-text-subtle'>
								Request data
							</p>
							{jsonBlock((viewTarget as AdminLog).details)}
						</div>
					)}
			</DetailsModal>
		</div>
	)
}
