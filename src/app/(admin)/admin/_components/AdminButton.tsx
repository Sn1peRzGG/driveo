'use client'

import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'danger'

const VARIANT_STYLES: Record<Variant, string> = {
	primary:
		'border border-transparent text-white bg-primary hover:bg-primary-hover focus:ring-primary',
	secondary:
		'border border-border-strong bg-card-bg text-text-muted hover:bg-main-bg focus:ring-gray-500',
	danger:
		'border border-transparent text-white bg-red-500 hover:bg-red-600 focus:ring-red-500',
}

interface AdminButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: Variant
	isLoading?: boolean
	icon?: ReactNode
}

export default function AdminButton({
	variant = 'primary',
	isLoading = false,
	icon,
	type = 'button',
	disabled,
	className = '',
	children,
	...props
}: AdminButtonProps) {
	return (
		<button
			type={type}
			disabled={disabled || isLoading}
			className={`inline-flex justify-center items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold shadow-sm transition-all cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_STYLES[variant]} ${className}`}
			{...props}
		>
			{isLoading ? <Loader2 className='animate-spin' size={16} /> : icon}
			{children}
		</button>
	)
}
