'use client'

import type { LogsConnection } from '@/src/hooks/admin/useAdminLogs'
import { Pause, Play } from 'lucide-react'

interface LiveIndicatorProps {
	isLive: boolean
	connection: LogsConnection
	onToggle: () => void
}

const DOT_STYLES: Record<LogsConnection, string> = {
	open: 'bg-emerald-500',
	connecting: 'bg-amber-500',
	paused: 'bg-zinc-400',
}

const LABELS: Record<LogsConnection, string> = {
	open: 'Live',
	connecting: 'Connecting',
	paused: 'Paused',
}

export default function LiveIndicator({
	isLive,
	connection,
	onToggle,
}: LiveIndicatorProps) {
	return (
		<button
			type='button'
			onClick={onToggle}
			title={isLive ? 'Pause live updates' : 'Resume live updates'}
			className='inline-flex h-10 items-center gap-2.5 rounded-xl border border-border-strong bg-card-bg px-4 text-sm font-semibold text-text-main shadow-sm transition-all hover:bg-main-bg cursor-pointer'
		>
			<span className='relative flex h-2.5 w-2.5'>
				{connection === 'open' && (
					<span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60' />
				)}
				<span
					className={`relative inline-flex h-2.5 w-2.5 rounded-full ${DOT_STYLES[connection]}`}
				/>
			</span>
			{LABELS[connection]}
			{isLive ? <Pause size={14} /> : <Play size={14} />}
		</button>
	)
}
