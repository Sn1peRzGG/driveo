import { bookingStatusMeta } from '@/constants/bookingStatus'
import type { BookingStatus } from '@/src/types/booking'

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
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function StatusDonut({
	counts,
}: {
	counts: Record<string, number>
}) {
	const total = STATUSES.reduce(
		(sum, status) => sum + (counts[status.key] || 0),
		0,
	)
	const visible = STATUSES.filter(status => (counts[status.key] || 0) > 0)
	const gap = visible.length > 1 ? 3 : 0
	let offset = 0

	return (
		<div className='flex flex-col items-center gap-6 px-5 py-6 sm:flex-row sm:px-6 xl:flex-col'>
			<div className='relative shrink-0'>
				<svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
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
							const segment = (
								<circle
									key={status.key}
									cx={SIZE / 2}
									cy={SIZE / 2}
									r={RADIUS}
									fill='none'
									stroke='currentColor'
									strokeWidth={STROKE}
									strokeDasharray={`${Math.max(length - gap, 0)} ${CIRCUMFERENCE - Math.max(length - gap, 0)}`}
									strokeDashoffset={-offset}
									transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
									className={status.text}
								/>
							)
							offset += length
							return segment
						})}
				</svg>
				<div className='absolute inset-0 flex flex-col items-center justify-center'>
					<span className='font-mono text-3xl font-bold text-text-main'>
						{total}
					</span>
					<span className='text-[11px] font-semibold uppercase tracking-wider text-text-muted'>
						bookings
					</span>
				</div>
			</div>

			<ul className='w-full space-y-2.5'>
				{STATUSES.map(status => {
					const count = counts[status.key] || 0
					const percent = total > 0 ? Math.round((count / total) * 100) : 0
					return (
						<li key={status.key} className='flex items-center gap-2.5 text-sm'>
							<span
								className={`h-2.5 w-2.5 shrink-0 rounded-full ${status.dot}`}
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
