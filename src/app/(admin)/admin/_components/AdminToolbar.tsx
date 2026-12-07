'use client'

import { RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import AdminButton from './AdminButton'

interface AdminToolbarProps {
	onReset?: () => void
	canReset?: boolean
	children: ReactNode
}

export default function AdminToolbar({
	onReset,
	canReset = false,
	children,
}: AdminToolbarProps) {
	return (
		<div className='flex flex-col lg:flex-row lg:items-center gap-3'>
			{children}
			{onReset && canReset && (
				<AdminButton
					variant='secondary'
					icon={<RotateCcw size={14} />}
					onClick={onReset}
					className='shrink-0'
				>
					Reset
				</AdminButton>
			)}
		</div>
	)
}
