'use client'

import { AlertTriangle } from 'lucide-react'
import type { ReactNode } from 'react'
import AdminButton from './AdminButton'
import AdminModal from './AdminModal'

interface ConfirmDialogProps {
	isOpen: boolean
	onClose: () => void
	onConfirm: () => void
	title: string
	description: ReactNode
	confirmText?: string
	variant?: 'danger' | 'primary'
	isLoading?: boolean
}

export default function ConfirmDialog({
	isOpen,
	onClose,
	onConfirm,
	title,
	description,
	confirmText = 'Confirm',
	variant = 'danger',
	isLoading = false,
}: ConfirmDialogProps) {
	return (
		<AdminModal
			isOpen={isOpen}
			onClose={onClose}
			title={title}
			icon={<AlertTriangle size={20} />}
			size='sm'
			isLoading={isLoading}
			footer={
				<>
					<AdminButton
						variant='secondary'
						onClick={onClose}
						disabled={isLoading}
					>
						Cancel
					</AdminButton>
					<AdminButton
						variant={variant}
						onClick={onConfirm}
						isLoading={isLoading}
					>
						{confirmText}
					</AdminButton>
				</>
			}
		>
			<p className='text-sm text-text-muted leading-relaxed'>{description}</p>
		</AdminModal>
	)
}
