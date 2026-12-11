'use client'

import {
	type AdminCity,
	type CityFormValues,
} from '@/src/hooks/admin/useAdminCities'
import { MapPin } from 'lucide-react'
import { useEffect, useState, type SubmitEvent } from 'react'
import AdminButton from './AdminButton'
import AdminField, { adminInputClass } from './AdminField'
import AdminModal from './AdminModal'

interface CityFormModalProps {
	isOpen: boolean
	onClose: () => void
	onSubmit: (values: CityFormValues) => void
	city?: AdminCity | null
	isLoading?: boolean
}

const buildInitialState = (city?: AdminCity | null): CityFormValues => ({
	name: city?.name ?? '',
})

export default function CityFormModal({
	isOpen,
	onClose,
	onSubmit,
	city,
	isLoading = false,
}: CityFormModalProps) {
	const [form, setForm] = useState<CityFormValues>(() =>
		buildInitialState(city),
	)

	useEffect(() => {
		if (isOpen) setForm(buildInitialState(city))
	}, [isOpen, city])

	const isValid = !!form.name.trim()

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!isValid || isLoading) return
		onSubmit({ name: form.name.trim() })
	}

	return (
		<AdminModal
			isOpen={isOpen}
			onClose={onClose}
			title={city ? 'Edit city' : 'Add city'}
			icon={<MapPin size={20} />}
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
						{city ? 'Save changes' : 'Create city'}
					</AdminButton>
				</>
			}
		>
			<AdminField label='City name' required>
				<input
					type='text'
					className={adminInputClass}
					value={form.name}
					disabled={isLoading}
					placeholder='Berlin'
					onChange={event => setForm({ name: event.target.value })}
				/>
			</AdminField>
		</AdminModal>
	)
}
