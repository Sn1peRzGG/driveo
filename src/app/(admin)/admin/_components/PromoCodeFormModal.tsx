'use client'

import DropdownInput from '@/src/components/ui/DropdownInput'
import {
	PROMO_TYPE_OPTIONS,
	type AdminPromoCode,
	type PromoCodeFormValues,
	type PromoCodeType,
} from '@/src/hooks/admin/useAdminPromoCodes'
import { Ticket } from 'lucide-react'
import { useEffect, useState, type SubmitEvent } from 'react'
import AdminButton from './AdminButton'
import AdminField, { adminInputClass } from './AdminField'
import AdminModal from './AdminModal'

interface SelectOption {
	label: string
	value: string
}

interface PromoCodeFormModalProps {
	isOpen: boolean
	onClose: () => void
	onSubmit: (values: PromoCodeFormValues) => void
	promoCode?: AdminPromoCode | null
	vehicleOptions: SelectOption[]
	isLoading?: boolean
}

const formatDateForInput = (dateStr?: string) => {
	if (!dateStr) return ''
	return new Date(dateStr).toISOString().split('T')[0]
}

const buildInitialState = (
	promo?: AdminPromoCode | null,
): PromoCodeFormValues => {
	const vehicleRef = promo?.vehicle
	const vehicleId =
		vehicleRef && typeof vehicleRef === 'object'
			? vehicleRef._id
			: (vehicleRef ?? '')

	return {
		code: promo?.code ?? '',
		type: promo?.type ?? 'GLOBAL',
		vehicle: vehicleId,
		discountPercentage: promo?.discountPercentage ?? 0,
		startDate: formatDateForInput(promo?.startDate),
		endDate: formatDateForInput(promo?.endDate),
		usageLimit: promo?.usageLimit ?? 0,
	}
}

export default function PromoCodeFormModal({
	isOpen,
	onClose,
	onSubmit,
	promoCode,
	vehicleOptions,
	isLoading = false,
}: PromoCodeFormModalProps) {
	const [form, setForm] = useState<PromoCodeFormValues>(() =>
		buildInitialState(promoCode),
	)
	const [discountInput, setDiscountInput] = useState<string>(
		promoCode ? String(promoCode.discountPercentage) : '',
	)
	const [usageLimitInput, setUsageLimitInput] = useState<string>(
		promoCode ? String(promoCode.usageLimit) : '0',
	)

	useEffect(() => {
		if (isOpen) {
			setForm(buildInitialState(promoCode))
			setDiscountInput(promoCode ? String(promoCode.discountPercentage) : '')
			setUsageLimitInput(promoCode ? String(promoCode.usageLimit) : '0')
		}
	}, [isOpen, promoCode])

	const setField = <K extends keyof PromoCodeFormValues>(
		key: K,
		value: PromoCodeFormValues[K],
	) => setForm(prev => ({ ...prev, [key]: value }))

	const discount = Number(discountInput)
	const usageLimitNum = Number(usageLimitInput)

	const isValid =
		!!form.code.trim() &&
		discount > 0 &&
		discount <= 100 &&
		!!form.startDate &&
		!!form.endDate &&
		new Date(form.startDate) <= new Date(form.endDate) &&
		Number.isFinite(usageLimitNum) &&
		usageLimitNum >= 0 &&
		(form.type === 'GLOBAL' || !!form.vehicle)

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!isValid || isLoading) return
		onSubmit({
			...form,
			code: form.code.trim().toUpperCase(),
			vehicle: form.type === 'GLOBAL' ? undefined : form.vehicle,
			discountPercentage: discount,
			usageLimit: usageLimitNum,
		})
	}

	return (
		<AdminModal
			isOpen={isOpen}
			onClose={onClose}
			title={promoCode ? 'Edit promo code' : 'Add promo code'}
			icon={<Ticket size={20} />}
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
						{promoCode ? 'Save changes' : 'Create code'}
					</AdminButton>
				</>
			}
		>
			<div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
				<AdminField label='Promo code' required>
					<input
						type='text'
						className={`${adminInputClass} uppercase`}
						value={form.code}
						disabled={isLoading}
						placeholder='SUMMER25'
						onChange={event =>
							setField('code', event.target.value.toUpperCase())
						}
					/>
				</AdminField>

				<AdminField label='Discount (%)' required>
					<input
						type='number'
						min={1}
						max={100}
						className={adminInputClass}
						value={discountInput}
						disabled={isLoading}
						placeholder='15'
						onChange={event => setDiscountInput(event.target.value)}
					/>
				</AdminField>

				<AdminField label='Type' required as='div'>
					<DropdownInput
						portal
						label='Type'
						options={PROMO_TYPE_OPTIONS}
						selected={form.type}
						disabled={isLoading}
						onSelect={value =>
							setForm(prev => ({
								...prev,
								type: value as PromoCodeType,
								vehicle: value === 'GLOBAL' ? '' : prev.vehicle,
							}))
						}
					/>
				</AdminField>

				<AdminField label='Usage limit (0 = unlimited)'>
					<input
						type='number'
						min={0}
						className={adminInputClass}
						value={usageLimitInput}
						disabled={isLoading}
						onChange={event => setUsageLimitInput(event.target.value)}
					/>
				</AdminField>

				{form.type === 'PER_VEHICLE' && (
					<div className='sm:col-span-2'>
						<AdminField label='Vehicle' required as='div'>
							<DropdownInput
								portal
								label='Vehicle'
								options={vehicleOptions}
								selected={form.vehicle ?? ''}
								disabled={isLoading}
								onSelect={value => setField('vehicle', value)}
							/>
						</AdminField>
					</div>
				)}

				<AdminField label='Start date' required>
					<input
						type='date'
						className={adminInputClass}
						value={form.startDate}
						disabled={isLoading}
						onChange={event => setField('startDate', event.target.value)}
					/>
				</AdminField>

				<AdminField label='End date' required>
					<input
						type='date'
						className={adminInputClass}
						value={form.endDate}
						disabled={isLoading}
						onChange={event => setField('endDate', event.target.value)}
					/>
				</AdminField>
			</div>
		</AdminModal>
	)
}
