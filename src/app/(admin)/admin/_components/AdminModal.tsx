'use client'

import type { SubmitEvent, ReactNode } from 'react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'

const SIZE_STYLES = {
	sm: 'max-w-md',
	md: 'max-w-xl',
	lg: 'max-w-3xl',
}

interface AdminModalProps {
	isOpen: boolean
	onClose: () => void
	title: string
	icon?: ReactNode
	size?: keyof typeof SIZE_STYLES
	isLoading?: boolean
	footer?: ReactNode
	onSubmit?: (event: SubmitEvent<HTMLFormElement>) => void
	children: ReactNode
}

export default function AdminModal({
	isOpen,
	onClose,
	title,
	icon,
	size = 'md',
	isLoading = false,
	footer,
	onSubmit,
	children,
}: AdminModalProps) {
	useEffect(() => {
		if (!isOpen) return

		const previousOverflow = document.body.style.overflow
		document.body.style.overflow = 'hidden'

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape' && !isLoading) onClose()
		}

		window.addEventListener('keydown', handleKeyDown)

		return () => {
			document.body.style.overflow = previousOverflow
			window.removeEventListener('keydown', handleKeyDown)
		}
	}, [isOpen, isLoading, onClose])

	if (!isOpen) return null

	const modalContent = (
		<>
			<div className='min-h-0 flex-1 overflow-y-auto overflow-x-hidden'>
				<div className='space-y-4'>{children}</div>
			</div>

			{footer && (
				<div className='mt-6 shrink-0 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-2 pt-4 border-t border-border-main'>
					{footer}
				</div>
			)}
		</>
	)

	return createPortal(
		<div className='fixed inset-0 z-100 flex items-center justify-center p-4 select-none animate-fade-in'>
			<div
				className='fixed inset-0 bg-main-bg/60 backdrop-blur-md transition-opacity'
				onClick={isLoading ? undefined : onClose}
			/>

			<div
				className={`relative z-10 flex w-full ${SIZE_STYLES[size]} max-h-[80dvh] flex-col overflow-visible rounded-2xl bg-card-bg p-6 text-left shadow-xl transition-all border border-border-main animate-scale-up`}
			>
				<div className='flex items-center gap-4 mb-5 shrink-0'>
					{icon && (
						<div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-main-bg text-text-muted border border-border-main'>
							{icon}
						</div>
					)}

					<h3 className='flex-1 min-w-0 text-lg font-bold text-text-main tracking-tight leading-6'>
						{title}
					</h3>
				</div>

				{onSubmit ? (
					<form onSubmit={onSubmit} className='flex min-h-0 flex-1 flex-col'>
						{modalContent}
					</form>
				) : (
					<div className='flex min-h-0 flex-1 flex-col'>{modalContent}</div>
				)}
			</div>
		</div>,
		document.body,
	)
}
