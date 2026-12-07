import type { ReactNode } from 'react'

interface AdminPageHeaderProps {
	title: string
	description?: string
	total?: number
	actions?: ReactNode
}

export default function AdminPageHeader({
	title,
	description,
	total,
	actions,
}: AdminPageHeaderProps) {
	return (
		<div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
			<div>
				<div className='flex items-center gap-3'>
					<h1 className='text-2xl font-bold text-text-main tracking-tight'>
						{title}
					</h1>
					{total !== undefined && (
						<span className='inline-flex items-center h-6 px-2.5 rounded-full bg-main-bg border border-border-main text-xs font-semibold text-text-muted'>
							{total}
						</span>
					)}
				</div>
				{description && (
					<p className='mt-1 text-sm text-text-muted'>{description}</p>
				)}
			</div>
			{actions && <div className='flex items-center gap-2'>{actions}</div>}
		</div>
	)
}
