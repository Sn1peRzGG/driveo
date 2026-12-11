'use client'

import DropdownInput from '@/src/components/ui/DropdownInput'
import {
	PROMO_TYPE_OPTIONS,
	type AdminPromoCode,
	type PromoCodeFormValues,
	type PromoCodeLookups,
	type PromoCodeType,
} from '@/src/hooks/admin/useAdminPromoCodes'
import { type LookupItem } from '@/src/hooks/admin/useAdminVehicles'
import { Ticket } from 'lucide-react'
import { useEffect, useState, type SubmitEvent } from 'react'
import AdminButton from './AdminButton'
import AdminField, { adminInputClass } from './AdminField'
import AdminModal from './AdminModal'

interface FormState extends PromoCodeFormValues {
	brand: string
	model: string
}

interface PromoCodeFormModalProps {
	isOpen: boolean
	onClose: () => void
	onSubmit: (values: PromoCodeFormValues) => void
	promoCode?: AdminPromoCode | null
	lookups: PromoCodeLookups
	allVehicles?: { _id: string; brand?: any; model?: any }[]
	isLoading?: boolean
}

const formatDateForInput = (dateStr?: string) => {
	if (!dateStr) return ''
	return new Date(dateStr).toISOString().split('T')[0]
}

const getBrandId = (brand: LookupItem['brand']) =>
	(brand && typeof brand === 'object' ? brand._id : brand) || ''

const toOptions = (items: LookupItem[]) =>
	items.map(item => ({ label: item.name, value: item._id }))

const buildInitialState = (
	promo?: AdminPromoCode | null,
	vehicles: { _id: string; brand?: any; model?: any }[] = [],
): FormState => {
	const vehicleRef = promo?.vehicle
	const vehicleId =
		vehicleRef && typeof vehicleRef === 'object'
			? vehicleRef._id
			: (vehicleRef ?? '')

	const foundVehicle = vehicles.find(v => v._id === vehicleId)
	const brandId = foundVehicle
		? typeof foundVehicle.brand === 'object'
			? foundVehicle.brand._id
			: foundVehicle.brand
		: vehicleRef && typeof vehicleRef === 'object' && vehicleRef.brand
			? typeof vehicleRef.brand === 'object'
				? vehicleRef.brand._id
				: vehicleRef.brand
			: ''

	const modelId = foundVehicle
		? typeof foundVehicle.model === 'object'
			? foundVehicle.model._id
			: foundVehicle.model
		: vehicleRef && typeof vehicleRef === 'object' && vehicleRef.model
			? typeof vehicleRef.model === 'object'
				? vehicleRef.model._id
				: vehicleRef.model
			: ''

	return {
		code: promo?.code ?? '',
		type: promo?.type ?? 'GLOBAL',
		vehicle: vehicleId,
		brand: brandId ?? '',
		model: modelId ?? '',
		discountPercentage: promo ? String(promo.discountPercentage) : '',
		startDate: formatDateForInput(promo?.startDate),
		endDate: formatDateForInput(promo?.endDate),
		usageLimit: promo ? String(promo.usageLimit) : '0',
	}
}

export default function PromoCodeFormModal({
	isOpen,
	onClose,
	onSubmit,
	promoCode,
	lookups,
	allVehicles = [],
	isLoading = false,
}: PromoCodeFormModalProps) {
	const [form, setForm] = useState<FormState>(() =>
		buildInitialState(promoCode, allVehicles),
	)

	useEffect(() => {
		if (isOpen) setForm(buildInitialState(promoCode, allVehicles))
	}, [isOpen, promoCode, allVehicles])

	const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
		setForm(prev => ({ ...prev, [key]: value }))

	const modelOptions = toOptions(
		lookups.models.filter(item => {
			const brandId = getBrandId(item.brand)
			return !brandId || brandId === form.brand
		}),
	)

	const handleModelSelect = (modelId: string) => {
		setField('model', modelId)
		const matchedVehicle = allVehicles.find(v => {
			const bId = typeof v.brand === 'object' ? v.brand?._id : v.brand
			const mId = typeof v.model === 'object' ? v.model?._id : v.model
			return bId === form.brand && mId === modelId
		})
		if (matchedVehicle) {
			setField('vehicle', matchedVehicle._id)
		}
	}

	const discount = Number(form.discountPercentage)
	const isValid =
		!!form.code.trim() &&
		discount > 0 &&
		discount <= 100 &&
		!!form.startDate &&
		!!form.endDate &&
		new Date(form.startDate) <= new Date(form.endDate) &&
		Number(form.usageLimit) >= 0 &&
		(form.type === 'GLOBAL' || !!form.vehicle)

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!isValid || isLoading) return
		const { brand, model, ...values } = form
		onSubmit(values)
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
						value={form.discountPercentage}
						disabled={isLoading}
						placeholder='15'
						onChange={event =>
							setField('discountPercentage', event.target.value)
						}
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
								brand: '',
								model: '',
							}))
						}
					/>
				</AdminField>

				<AdminField label='Usage limit (0 = unlimited)'>
					<input
						type='number'
						min={0}
						className={adminInputClass}
						value={form.usageLimit}
						disabled={isLoading}
						onChange={event => setField('usageLimit', event.target.value)}
					/>
				</AdminField>

				{form.type === 'PER_VEHICLE' && (
					<>
						<AdminField label='Brand' required as='div'>
							<DropdownInput
								portal
								label='Brand'
								options={toOptions(lookups.brands)}
								selected={form.brand}
								disabled={isLoading}
								onSelect={value =>
									setForm(prev => ({
										...prev,
										brand: value,
										model: '',
										vehicle: '',
									}))
								}
							/>
						</AdminField>

						<AdminField label='Model' required as='div'>
							<DropdownInput
								portal
								label='Model'
								options={modelOptions}
								selected={form.model}
								disabled={isLoading || !form.brand}
								onSelect={handleModelSelect}
							/>
						</AdminField>
					</>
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
