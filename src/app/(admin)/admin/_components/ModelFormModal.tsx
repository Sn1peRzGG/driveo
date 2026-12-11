'use client'

import DropdownInput, {
	type DropdownOption,
} from '@/src/components/ui/DropdownInput'
import type { ModelFormValues } from '@/src/hooks/admin/useAdminModels'
import { getModelBrandId, type AdminModel } from '@/src/types/adminCatalog'
import { Layers } from 'lucide-react'
import { useEffect, useState, type SubmitEvent } from 'react'
import AdminButton from '../_components/AdminButton'
import AdminField, { adminInputClass } from '../_components/AdminField'
import AdminModal from '../_components/AdminModal'

interface ModelFormModalProps {
	isOpen: boolean
	onClose: () => void
	onSubmit: (values: ModelFormValues) => void
	brandOptions: DropdownOption[]
	model?: AdminModel | null
	brandLocked?: boolean
	defaultBrand?: string
	isLoading?: boolean
}

export default function ModelFormModal({
	isOpen,
	onClose,
	onSubmit,
	brandOptions,
	model,
	brandLocked = false,
	defaultBrand = '',
	isLoading = false,
}: ModelFormModalProps) {
	const [name, setName] = useState('')
	const [brand, setBrand] = useState('')

	useEffect(() => {
		if (!isOpen) return
		setName(model?.name ?? '')
		setBrand(model ? getModelBrandId(model) : defaultBrand)
	}, [isOpen, model, defaultBrand])

	const trimmed = name.trim()
	const isChanged =
		!model || trimmed !== model.name || brand !== getModelBrandId(model)
	const isValid = trimmed.length >= 2 && !!brand && isChanged

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!isValid || isLoading) return
		onSubmit({ name: trimmed, brand })
	}

	return (
		<AdminModal
			isOpen={isOpen}
			onClose={onClose}
			title={model ? 'Edit model' : 'Add model'}
			icon={<Layers size={20} />}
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
						{model ? 'Save changes' : 'Create model'}
					</AdminButton>
				</>
			}
		>
			<AdminField label='Brand' required as='div'>
				<DropdownInput
					portal
					label='Brand'
					options={brandOptions}
					selected={brand}
					disabled={isLoading || brandLocked}
					onSelect={setBrand}
				/>
				{brandLocked && (
					<p className='text-xs text-text-subtle'>
						The brand cannot be changed while vehicles use this model.
					</p>
				)}
			</AdminField>

			<AdminField label='Model name' required>
				<input
					type='text'
					className={adminInputClass}
					value={name}
					disabled={isLoading}
					placeholder='Camry XV70'
					onChange={event => setName(event.target.value)}
				/>
			</AdminField>
		</AdminModal>
	)
}
