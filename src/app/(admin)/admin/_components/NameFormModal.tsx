'use client'

import { useEffect, useState, type ReactNode, type SubmitEvent } from 'react'
import AdminButton from './AdminButton'
import AdminField, { adminInputClass } from './AdminField'
import AdminModal from './AdminModal'

interface NameFormModalProps {
	isOpen: boolean
	onClose: () => void
	onSubmit: (name: string) => void
	title: string
	submitText: string
	icon: ReactNode
	placeholder?: string
	initialName?: string
	isLoading?: boolean
}

export default function NameFormModal({
	isOpen,
	onClose,
	onSubmit,
	title,
	submitText,
	icon,
	placeholder,
	initialName = '',
	isLoading = false,
}: NameFormModalProps) {
	const [name, setName] = useState('')

	useEffect(() => {
		if (isOpen) setName(initialName)
	}, [isOpen, initialName])

	const trimmed = name.trim()
	const isValid = trimmed.length >= 2 && trimmed !== initialName

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!isValid || isLoading) return
		onSubmit(trimmed)
	}

	return (
		<AdminModal
			isOpen={isOpen}
			onClose={onClose}
			title={title}
			icon={icon}
			size='sm'
			isLoading={isLoading}
			onSubmit={handleSubmit}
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
						type='submit'
						isLoading={isLoading}
						disabled={!isValid}
						className='min-w-28'
					>
						{submitText}
					</AdminButton>
				</>
			}
		>
			<AdminField label='Name' required>
				<input
					type='text'
					className={adminInputClass}
					value={name}
					disabled={isLoading}
					placeholder={placeholder}
					onChange={event => setName(event.target.value)}
				/>
			</AdminField>
		</AdminModal>
	)
}
