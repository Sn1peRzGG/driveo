import type { Trend } from '@/src/lib/dashboardStats'
import {
	ArrowDownRight,
	ArrowUpRight,
	Minus,
	type LucideIcon,
} from 'lucide-react'
import Sparkline from './Sparkline'

type Tone = 'emerald' | 'primary' | 'sky' | 'violet'

const TONES: Record<Tone, { icon: string; spark: string }> = {
	emerald: {
		icon: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
		spark: 'text-emerald-500',
	},
	primary: {
		icon: 'bg-primary/10 text-primary border-primary/20',
		spark: 'text-primary',
	},
	sky: {
		icon: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
		spark: 'text-sky-500',
	},
	violet: {
		icon: 'bg-violet-500/10 text-violet-500 border-violet-500/20',
		spark: 'text-violet-500',
	},
}

interface KpiCardProps {
	label: string
	value: string | number
	icon: LucideIcon
	tone: Tone
	subtext?: string
	trend?: Trend
	spark?: number[]
}

export function TrendBadge({ trend }: { trend: Trend }) {
	const style =
		trend.direction === 'up'
			? 'bg-emerald-500/10 text-emerald-500'
			: trend.direction === 'down'
				? 'bg-red-500/10 text-red-500'
				: 'bg-zinc-500/10 text-zinc-400'
	const Icon =
		trend.direction === 'up'
			? ArrowUpRight
			: trend.direction === 'down'
				? ArrowDownRight
				: Minus
	const text =
		trend.percent === null
			? 'New'
			: `${trend.percent > 0 ? '+' : ''}${trend.percent.toFixed(1)}%`

	return (
		<span
			className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold ${style}`}
		>
			<Icon className='h-3 w-3' />
			{text}
		</span>
	)
}

export default function KpiCard({
	label,
	value,
	icon: Icon,
	tone,
	subtext,
	trend,
	spark,
}: KpiCardProps) {
	const styles = TONES[tone]

	return (
		<div className='group/kpi relative overflow-hidden rounded-2xl border border-border-main bg-card-bg p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong/40 hover:shadow-md'>
			<div className='flex items-start justify-between gap-3'>
				<div className='min-w-0'>
					<p className='truncate text-xs font-semibold uppercase tracking-wider text-text-muted'>
						{label}
					</p>
					<p className='mt-2 truncate font-mono text-2xl font-bold tracking-tight text-text-main sm:text-3xl'>
						{value}
					</p>
				</div>
				<div
					className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover/kpi:scale-105 ${styles.icon}`}
				>
					<Icon className='h-5 w-5' />
				</div>
			</div>

			{spark && (
				<div className='-mx-1 mt-3 origin-center transition-transform duration-200 group-hover/kpi:scale-[1.03]'>
					<Sparkline values={spark} className={styles.spark} />
				</div>
			)}

			<div className='mt-3 flex items-center justify-between gap-2 border-t border-border-main/50 pt-3 text-xs'>
				<span className='truncate text-text-muted'>{subtext}</span>
				{trend && <TrendBadge trend={trend} />}
			</div>
		</div>
	)
}
