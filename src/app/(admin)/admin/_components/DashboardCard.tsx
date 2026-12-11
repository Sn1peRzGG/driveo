import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

interface DashboardCardProps {
	title: string
	subtitle?: string
	href?: string
	linkLabel?: string
	action?: ReactNode
	className?: string
	children: ReactNode
}

export default function DashboardCard({
	title,
	subtitle,
	href,
	linkLabel = 'View all',
	action,
	className = '',
	children,
}: DashboardCardProps) {
	return (
		<section
			className={`flex flex-col overflow-hidden rounded-2xl border border-border-main bg-card-bg shadow-xs ${className}`}
		>
			<div className='flex items-start justify-between gap-4 border-b border-border-main/60 px-5 py-4 sm:px-6'>
				<div className='min-w-0'>
					<h2 className='text-base font-bold text-text-main'>{title}</h2>
					{subtitle && (
						<p className='mt-0.5 text-xs text-text-muted'>{subtitle}</p>
					)}
				</div>
				{action}
				{href && (
					<Link
						href={href}
						className='inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary-hover'
					>
						{linkLabel}
						<ArrowUpRight className='h-3.5 w-3.5' />
					</Link>
				)}
			</div>
			<div className='flex-1'>{children}</div>
		</section>
	)
}
