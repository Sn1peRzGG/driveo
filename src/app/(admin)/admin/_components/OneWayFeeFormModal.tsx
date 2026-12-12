'use client'

import DropdownInput, {
	type DropdownOption,
} from '@/src/components/ui/DropdownInput'
import type { OneWayFeeFormValues } from '@/src/hooks/admin/useAdminOneWayFees'
import type { AdminOneWayFee } from '@/src/types/adminCatalog'
import { ArrowRightLeft } from 'lucide-react'
import { useEffect, useState, type SubmitEvent } from 'react'
import AdminButton from './AdminButton'
import AdminField, { adminInputClass } from './AdminField'
import AdminModal from './AdminModal'

interface OneWayFeeFormModalProps {
	isOpen: boolean
	onClose: () => void
	onSubmit: (values: OneWayFeeFormValues) => void
	cityOptions: DropdownOption[]
	fee?: AdminOneWayFee | null
	isLoading?: boolean
}

export default function OneWayFeeFormModal({
	isOpen,
	onClose,
	onSubmit,
	cityOptions,
	fee,
	isLoading = false,
}: OneWayFeeFormModalProps) {
	const [originCity, setOriginCity] = useState('')
	const [destinationCity, setDestinationCity] = useState('')
	const [amount, setAmount] = useState('')
	const [bothWays, setBothWays] = useState(true)

	useEffect(() => {
		if (!isOpen) return
		setOriginCity(fee?.originCity?._id ?? '')
		setDestinationCity(fee?.destinationCity?._id ?? '')
		setAmount(fee ? String(fee.fee) : '')
		setBothWays(true)
	}, [isOpen, fee])

	const parsedAmount = Number(amount)
	const isValid =
		amount.trim() !== '' &&
		parsedAmount >= 0 &&
		!!originCity &&
		!!destinationCity &&
		originCity !== destinationCity &&
		(!fee || parsedAmount !== fee.fee)

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!isValid || isLoading) return
		onSubmit({
			originCity,
			destinationCity,
			fee: parsedAmount,
			bothWays: !fee && bothWays,
		})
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
						options={cityOptions}
						selected={originCity}
						disabled={isLoading || !!fee}
						onSelect={setOriginCity}
					/>
				</AdminField>

				<AdminField label='Destination city' required as='div'>
					<DropdownInput
						portal
						label='Destination city'
						options={cityOptions.filter(option => option.value !== originCity)}
						selected={destinationCity}
						disabled={isLoading || !!fee}
						onSelect={setDestinationCity}
					/>
				</AdminField>

				<AdminField label='Fee amount' required>
					<input
						type='number'
						min={0}
						step='0.01'
						className={adminInputClass}
						value={amount}
						disabled={isLoading}
						placeholder='0.00'
						onChange={event => setAmount(event.target.value)}
					/>
				</AdminField>

				{fee ? (
					<p className='text-xs text-text-subtle'>
						The route is fixed. To change the cities, delete this fee and add a
						new one.
					</p>
				) : (
					<>
						<label className='flex cursor-pointer items-center gap-2.5 text-sm text-text-main'>
							<input
								type='checkbox'
								checked={bothWays}
								disabled={isLoading}
								onChange={event => setBothWays(event.target.checked)}
								className='h-4 w-4 accent-primary'
							/>
							Also add the reverse route with the same fee
						</label>
						<p className='text-xs text-text-subtle'>
							If the route already exists, its fee is overwritten.
						</p>
					</>
				)}
			</div>
		</AdminModal>
	)
}
