'use client'

import type { LucideIcon } from 'lucide-react'

export interface RowAction {
	label: string
	icon: LucideIcon
	onClick: () => void
	variant?: 'default' | 'danger'
	hidden?: boolean
	disabled?: boolean
}

export default function RowActions({ actions }: { actions: RowAction[] }) {
	return (
		<div className='flex items-center justify-end gap-1.5'>
			{actions
				.filter(action => !action.hidden)
				.map(action => {
					const Icon = action.icon
					return (
						<button
							key={action.label}
							type='button'
							title={action.label}
							aria-label={action.label}
							disabled={action.disabled}
							onClick={action.onClick}
							className={`flex h-8 w-8 items-center justify-center rounded-lg border border-border-main bg-card-bg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
								action.variant === 'danger'
									? 'text-text-muted hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30'
									: 'text-text-muted hover:bg-ui-hover hover:text-text-main'
							}`}
						>
							<Icon size={15} />
						</button>
					)
				})}
		</div>
	)
}
