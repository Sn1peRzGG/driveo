import {
	bookingStatusMeta,
	bookingStatusStyles,
} from '@/constants/bookingStatus'
import { ROLE_CONFIG } from '@/constants/roleConfig'
import type { BookingStatus } from '@/src/types/booking'
import type { UserRole } from '@/src/types/user'

export function RoleBadge({ role }: { role: UserRole }) {
	const config = ROLE_CONFIG[role] ?? ROLE_CONFIG.USER
	const Icon = config.icon

	return (
		<span
			className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${config.bg}`}
		>
			<Icon size={13} />
			{config.label}
		</span>
	)
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
	const meta = bookingStatusMeta[status]
	const Icon = meta.icon

	return (
		<span
			className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap ${bookingStatusStyles[status]}`}
		>
			<Icon size={13} />
			{meta.label}
		</span>
	)
}

interface ToggleBadgeProps {
	value: boolean
	trueLabel: string
	falseLabel: string
}

export function ToggleBadge({
	value,
	trueLabel,
	falseLabel,
}: ToggleBadgeProps) {
	return (
		<span
			className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap ${
				value
					? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'
					: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
			}`}
		>
			<span
				className={`h-1.5 w-1.5 rounded-full ${value ? 'bg-emerald-500' : 'bg-zinc-400'}`}
			/>
			{value ? trueLabel : falseLabel}
		</span>
	)
}
