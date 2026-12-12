'use client'

import type { SortState } from '@/src/lib/tableSort'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { ReactNode } from 'react'

export interface Column<T> {
	header: string
	accessor: (row: T) => ReactNode
	className?: string
	sortKey?: string
}

interface AdminTableProps<T> {
	columns: Column<T>[]
	data: T[]
	keyExtractor: (row: T) => string
	emptyMessage?: string
	sort?: SortState | null
	onSort?: (key: string) => void
}

export function AdminTable<T>({
	columns,
	data,
	keyExtractor,
	emptyMessage = 'No records found.',
	sort,
	onSort,
}: AdminTableProps<T>) {
	return (
		<div className='overflow-x-auto border border-border-main rounded-xl bg-card-bg'>
			<table className='w-full text-left border-collapse'>
				<thead>
					<tr className='border-b border-border-main bg-main-bg text-text-muted text-xs uppercase'>
						{columns.map((col, idx) => {
							const isSortable = !!col.sortKey && !!onSort
							const isActive = isSortable && sort?.key === col.sortKey
							const SortIcon = !isActive
								? ChevronsUpDown
								: sort?.direction === 'asc'
									? ArrowUp
									: ArrowDown

							return (
								<th
									key={idx}
									aria-sort={
										isSortable
											? isActive
												? sort?.direction === 'asc'
													? 'ascending'
													: 'descending'
												: 'none'
											: undefined
									}
									className={`p-4 font-semibold ${col.className || ''}`}
								>
									{isSortable ? (
										<button
											type='button'
											onClick={() => onSort(col.sortKey!)}
											className={`group inline-flex select-none items-center gap-1.5 uppercase transition-colors cursor-pointer hover:text-text-main focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 rounded ${
												isActive ? 'text-text-main' : ''
											}`}
										>
											{col.header}
											<SortIcon
												size={13}
												className={`shrink-0 transition-opacity ${
													isActive
														? 'text-primary opacity-100'
														: 'opacity-0 group-hover:opacity-60 group-focus-visible:opacity-60'
												}`}
											/>
										</button>
									) : (
										col.header
									)}
								</th>
							)
						})}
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
							<tr key={keyExtractor(row)} className='hover:bg-main-bg/50'>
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
