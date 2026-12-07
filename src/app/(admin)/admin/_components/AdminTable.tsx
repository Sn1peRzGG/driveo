'use client'

import { ReactNode } from 'react'

export interface Column<T> {
	header: string
	accessor: (row: T) => ReactNode
	className?: string
}

interface AdminTableProps<T> {
	columns: Column<T>[]
	data: T[]
	keyExtractor: (row: T) => string
	emptyMessage?: string
}

export function AdminTable<T>({
	columns,
	data,
	keyExtractor,
	emptyMessage = 'No records found.',
}: AdminTableProps<T>) {
	return (
		<div className='overflow-x-auto border border-border-main rounded-xl bg-card-bg'>
			<table className='w-full text-left border-collapse'>
				<thead>
					<tr className='border-b border-border-main bg-main-bg text-text-muted text-xs uppercase'>
						{columns.map((col, idx) => (
							<th
								key={idx}
								className={`p-4 font-semibold ${col.className || ''}`}
							>
								{col.header}
							</th>
						))}
					</tr>
				</thead>
				<tbody className='divide-y divide-border-main'>
					{data.length === 0 ? (
						<tr>
							<td
								colSpan={columns.length}
								className='p-8 text-center text-sm text-text-muted'
							>
								{emptyMessage}
							</td>
						</tr>
					) : (
						data.map(row => (
							<tr
								key={keyExtractor(row)}
								className='hover:bg-main-bg/50 transition-colors'
							>
								{columns.map((col, idx) => (
									<td
										key={idx}
										className={`p-4 text-sm ${col.className || ''}`}
									>
										{col.accessor(row)}
									</td>
								))}
							</tr>
						))
					)}
				</tbody>
			</table>
		</div>
	)
}
