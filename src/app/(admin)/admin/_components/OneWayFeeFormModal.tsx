'use client'

import DropdownInput from '@/src/components/ui/DropdownInput'
import {
	type AdminOneWayFee,
	type OneWayFeeFormValues,
} from '@/src/hooks/admin/useAdminOneWayFees'
import { ArrowRightLeft } from 'lucide-react'
import { useEffect, useState, type SubmitEvent } from 'react'
import AdminButton from './AdminButton'
import AdminField, { adminInputClass } from './AdminField'
import AdminModal from './AdminModal'

interface LookupItem {
	_id: string
	name: string
}

interface OneWayFeeFormModalProps {
	isOpen: boolean
	onClose: () => void
	onSubmit: (values: OneWayFeeFormValues) => void
	fee?: AdminOneWayFee | null
	cities: LookupItem[]
	isLoading?: boolean
}

const buildInitialState = (
	fee?: AdminOneWayFee | null,
): OneWayFeeFormValues => ({
	originCity: fee?.originCity?._id ?? '',
	destinationCity: fee?.destinationCity?._id ?? '',
	fee: fee ? String(fee.fee) : '',
})

const toOptions = (items: LookupItem[]) =>
	items.map(item => ({ label: item.name, value: item._id }))

export default function OneWayFeeFormModal({
	isOpen,
	onClose,
	onSubmit,
	fee,
	cities,
	isLoading = false,
}: OneWayFeeFormModalProps) {
	const [form, setForm] = useState<OneWayFeeFormValues>(() =>
		buildInitialState(fee),
	)

	useEffect(() => {
		if (isOpen) setForm(buildInitialState(fee))
	}, [isOpen, fee])

	const setField = <K extends keyof OneWayFeeFormValues>(
		key: K,
		value: OneWayFeeFormValues[K],
	) => setForm(prev => ({ ...prev, [key]: value }))

	const isValid =
		!!form.originCity &&
		!!form.destinationCity &&
		form.originCity !== form.destinationCity &&
		Number(form.fee) >= 0

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!isValid || isLoading) return
		onSubmit(form)
	}

	return (
		<AdminModal
			isOpen={isOpen}
			onClose={onClose}
			title={fee ? 'Edit one-way fee' : 'Add one-way fee'}
			icon={<ArrowRightLeft size={20} />}
			size='md'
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
						{fee ? 'Save changes' : 'Create fee'}
					</AdminButton>
				</>
			}
		>
			<div className='space-y-4'>
				<AdminField label='Origin city' required as='div'>
					<DropdownInput
						portal
						label='Origin city'
						options={toOptions(cities)}
						selected={form.originCity}
						disabled={isLoading}
						onSelect={value => setField('originCity', value)}
					/>
				</AdminField>

				<AdminField label='Destination city' required as='div'>
					<DropdownInput
						portal
						label='Destination city'
						options={toOptions(cities)}
						selected={form.destinationCity}
						disabled={isLoading}
						onSelect={value => setField('destinationCity', value)}
					/>
				</AdminField>

				<AdminField label='Fee amount' required>
					<input
						type='number'
						min={0}
						step='0.01'
						className={adminInputClass}
						value={form.fee}
						disabled={isLoading}
						onChange={event => setField('fee', event.target.value)}
					/>
				</AdminField>
			</div>
		</AdminModal>
	)
}
