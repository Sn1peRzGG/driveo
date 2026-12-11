'use client'

import type { AdminBrand } from '@/src/types/adminCatalog'
import { Bookmark } from 'lucide-react'
import { useEffect, useState, type SubmitEvent } from 'react'
import AdminButton from '../_components/AdminButton'
import AdminField, { adminInputClass } from '../_components/AdminField'
import AdminModal from '../_components/AdminModal'

interface BrandFormModalProps {
	isOpen: boolean
	onClose: () => void
	onSubmit: (name: string) => void
	brand?: AdminBrand | null
	isLoading?: boolean
}

export default function BrandFormModal({
	isOpen,
	onClose,
	onSubmit,
	brand,
	isLoading = false,
}: BrandFormModalProps) {
	const [name, setName] = useState('')

	useEffect(() => {
		if (isOpen) setName(brand?.name ?? '')
	}, [isOpen, brand])

	const trimmed = name.trim()
	const isValid = trimmed.length >= 2 && trimmed !== brand?.name

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!isValid || isLoading) return
		onSubmit(trimmed)
	}

	return (
		<AdminModal
			isOpen={isOpen}
			onClose={onClose}
			title={brand ? 'Edit brand' : 'Add brand'}
			icon={<Bookmark size={20} />}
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
						{brand ? 'Save changes' : 'Create brand'}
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
					placeholder='Toyota'
					onChange={event => setName(event.target.value)}
				/>
			</AdminField>
		</AdminModal>
	)
}
