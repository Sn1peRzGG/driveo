'use client'

import type {
	AdminCategory,
	CategoryFormValues,
} from '@/src/hooks/admin/useAdminCategories'
import { FolderTree } from 'lucide-react'
import { useEffect, useState, type SubmitEvent } from 'react'
import AdminButton from './AdminButton'
import AdminField, { adminInputClass } from './AdminField'
import AdminModal from './AdminModal'
import ImageUploader from './ImageUploader'

interface CategoryFormModalProps {
	isOpen: boolean
	onClose: () => void
	onSubmit: (values: CategoryFormValues) => void
	category?: AdminCategory | null
	isLoading?: boolean
}

export default function CategoryFormModal({
	isOpen,
	onClose,
	onSubmit,
	category,
	isLoading = false,
}: CategoryFormModalProps) {
	const [name, setName] = useState('')
	const [existingImage, setExistingImage] = useState<string | null>(null)
	const [newImages, setNewImages] = useState<File[]>([])

	useEffect(() => {
		if (!isOpen) return
		setName(category?.name ?? '')
		setExistingImage(category?.imageUrl || null)
		setNewImages([])
	}, [isOpen, category])

	const isValid = !!name.trim() && (!!existingImage || newImages.length > 0)

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!isValid || isLoading) return
		onSubmit({ name: name.trim(), imageFile: newImages[0] ?? null })
	}

	return (
		<AdminModal
			isOpen={isOpen}
			onClose={onClose}
			title={category ? 'Edit category' : 'Add category'}
			icon={<FolderTree size={20} />}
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
						{category ? 'Save changes' : 'Create category'}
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
					placeholder='SUV'
					onChange={event => setName(event.target.value)}
				/>
			</AdminField>

			<AdminField label='Image (max 4MB)' required as='div'>
				<ImageUploader
					existing={existingImage ? [existingImage] : []}
					files={newImages}
					max={1}
					disabled={isLoading}
					onRemoveExisting={() => setExistingImage(null)}
					onAddFiles={files => setNewImages(files.slice(0, 1))}
					onRemoveFile={() => setNewImages([])}
				/>
			</AdminField>
		</AdminModal>
	)
}
