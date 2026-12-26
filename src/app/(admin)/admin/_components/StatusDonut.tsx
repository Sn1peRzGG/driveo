'use client'

import { bookingStatusMeta } from '@/constants/bookingStatus'
import type { BookingStatus } from '@/src/types/booking'
import { useState } from 'react'

const STATUS_COLORS: Record<BookingStatus, { text: string; dot: string }> = {
	PENDING: { text: 'text-amber-500', dot: 'bg-amber-500' },
	CONFIRMED: { text: 'text-emerald-500', dot: 'bg-emerald-500' },
	ACTIVE: { text: 'text-primary', dot: 'bg-primary' },
	COMPLETED: { text: 'text-blue-500', dot: 'bg-blue-500' },
	CANCELLED: { text: 'text-red-500', dot: 'bg-red-500' },
}

const STATUSES = (Object.keys(bookingStatusMeta) as BookingStatus[]).map(
	key => ({
		key,
		label: bookingStatusMeta[key].label,
		...STATUS_COLORS[key],
	}),
)

const SIZE = 160
const STROKE = 18
const RADIUS = (SIZE - STROKE - 8) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function StatusDonut({
	counts,
}: {
	counts: Record<string, number>
}) {
	const [hoveredKey, setHoveredKey] = useState<BookingStatus | null>(null)

	const total = STATUSES.reduce(
		(sum, status) => sum + (counts[status.key] || 0),
		0,
	)
	const visible = STATUSES.filter(status => (counts[status.key] || 0) > 0)
	const gap = visible.length > 1 ? 3 : 0
	let offset = 0

	const hoveredStatus = hoveredKey
		? STATUSES.find(status => status.key === hoveredKey)
		: null
	const hoveredCount = hoveredKey ? counts[hoveredKey] || 0 : 0
	const hoveredPercent =
		hoveredKey && total > 0 ? Math.round((hoveredCount / total) * 100) : 0

	return (
		<div className='flex flex-col items-center gap-6 px-5 py-6 sm:flex-row sm:px-6 xl:flex-col'>
			<div className='relative shrink-0'>
				<svg
					width={SIZE}
					height={SIZE}
					viewBox={`0 0 ${SIZE} ${SIZE}`}
					className='overflow-visible'
				>
					<circle
						cx={SIZE / 2}
						cy={SIZE / 2}
						r={RADIUS}
						fill='none'
						strokeWidth={STROKE}
						className='stroke-border-main'
					/>
					{total > 0 &&
						visible.map(status => {
							const length = ((counts[status.key] || 0) / total) * CIRCUMFERENCE
							const isHovered = hoveredKey === status.key
							const isDimmed = hoveredKey !== null && !isHovered
							const dashLength = Math.max(length - gap, 0)

							const segment = (
								<circle
									key={status.key}
									cx={SIZE / 2}
									cy={SIZE / 2}
									r={RADIUS}
									fill='none'
									stroke='currentColor'
									strokeWidth={isHovered ? STROKE + 5 : STROKE}
									strokeDasharray={`${dashLength} ${CIRCUMFERENCE - dashLength}`}
									strokeDashoffset={-offset}
									transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
									onMouseEnter={() => setHoveredKey(status.key)}
									onMouseLeave={() => setHoveredKey(null)}
									className={`cursor-pointer transition-all duration-200 ease-out ${status.text} ${
										isDimmed ? 'opacity-35' : 'opacity-100'
									}`}
									style={{
										transformOrigin: `${SIZE / 2}px ${SIZE / 2}px`,
										transform: `rotate(-90deg) scale(${isHovered ? 1.05 : 1})`,
									}}
								/>
							)
							offset += length
							return segment
						})}
				</svg>
				<div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center'>
					<span className='font-mono text-3xl font-bold text-text-main transition-all duration-150'>
						{hoveredStatus ? hoveredCount : total}
					</span>
					<span className='text-[11px] font-semibold uppercase tracking-wider text-text-muted'>
						{hoveredStatus
							? `${hoveredStatus.label} (${hoveredPercent}%)`
							: 'bookings'}
					</span>
				</div>
			</div>

			<ul className='w-full space-y-1.5'>
				{STATUSES.map(status => {
					const count = counts[status.key] || 0
					const percent = total > 0 ? Math.round((count / total) * 100) : 0
					const isHovered = hoveredKey === status.key
					const isDimmed = hoveredKey !== null && !isHovered

					return (
						<li
							key={status.key}
							onMouseEnter={() => setHoveredKey(status.key)}
							onMouseLeave={() => setHoveredKey(null)}
							className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-sm transition-all duration-150 ${
								isHovered
									? 'scale-[1.02] bg-ui-hover'
									: isDimmed
										? 'opacity-45'
										: ''
							}`}
						>
							<span
								className={`h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-150 ${status.dot} ${
									isHovered ? 'scale-125' : ''
								}`}
							/>
							<span className='flex-1 text-text-muted'>{status.label}</span>
							<span className='font-mono font-semibold text-text-main'>
								{count}
							</span>
							<span className='w-9 text-right font-mono text-xs text-text-subtle'>
								{percent}%
							</span>
						</li>
					)
				})}
			</ul>
		</div>
	)
}
