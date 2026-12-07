import type { ReactNode } from 'react'

export const adminInputClass =
	'w-full h-10 rounded-xl border border-border-main bg-main-bg px-4 text-sm text-text-main placeholder:text-text-subtle outline-none transition-colors hover:border-border-strong focus:border-primary disabled:opacity-60 disabled:cursor-not-allowed'

interface AdminFieldProps {
	label: string
	required?: boolean
	error?: string | null
	as?: 'label' | 'div'
	className?: string
	children: ReactNode
}

export default function AdminField({
	label,
	required = false,
	error,
	as: Tag = 'label',
	className = '',
	children,
}: AdminFieldProps) {
	return (
		<Tag className={`block space-y-1.5 ${className}`}>
			<span className='block text-xs font-semibold text-text-muted'>
				{label}
				{required && <span className='ml-0.5 text-red-500'>*</span>}
			</span>
			{children}
			{error && <span className='block text-xs text-red-500'>{error}</span>}
		</Tag>
	)
}
