'use client'

import DropdownInput from '@/src/components/ui/DropdownInput'
import {
	FUEL_TYPE_OPTIONS,
	TRANSMISSION_OPTIONS,
	type AdminVehicle,
	type FuelType,
	type LookupItem,
	type Transmission,
	type VehicleFormValues,
	type VehicleLookups,
} from '@/src/hooks/admin/useAdminVehicles'
import { Car } from 'lucide-react'
import { useEffect, useState, type SubmitEvent } from 'react'
import AdminButton from './AdminButton'
import AdminField, { adminInputClass } from './AdminField'
import AdminModal from './AdminModal'
import ImageUploader from './ImageUploader'

interface FormState extends Omit<VehicleFormValues, 'features'> {
	featuresText: string
}

interface VehicleFormModalProps {
	isOpen: boolean
	onClose: () => void
	onSubmit: (values: VehicleFormValues) => void
	vehicle?: AdminVehicle | null
	lookups: VehicleLookups
	isLoading?: boolean
}

const MAX_IMAGES = 3
const MIN_YEAR = 1980
const textareaClass = adminInputClass.replace(
	'h-10',
	'min-h-24 py-2.5 resize-y',
)

const buildInitialState = (vehicle?: AdminVehicle | null): FormState => ({
	brand: vehicle?.brand?._id ?? '',
	model: vehicle?.model?._id ?? '',
	category: vehicle?.category?._id ?? '',
	city: vehicle?.city?._id ?? '',
	year: vehicle ? String(vehicle.year) : String(new Date().getFullYear()),
	pricePerDay: vehicle ? String(vehicle.pricePerDay) : '',
	seats: vehicle ? String(vehicle.seats) : '5',
	doors: vehicle ? String(vehicle.doors) : '4',
	transmission: vehicle?.transmission ?? 'AUTOMATIC',
	fuelType: vehicle?.fuelType ?? 'PETROL',
	type: vehicle?.type ?? 'car',
	description: vehicle?.description ?? '',
	featuresText: vehicle?.features?.join(', ') ?? '',
	isAvailable: vehicle?.isAvailable ?? true,
	existingImages: vehicle?.images ?? [],
	newImages: [],
})

const getBrandId = (brand: LookupItem['brand']) =>
	(brand && typeof brand === 'object' ? brand._id : brand) || ''

const toOptions = (items: LookupItem[]) =>
	items.map(item => ({ label: item.name, value: item._id }))

export default function VehicleFormModal({
	isOpen,
	onClose,
	onSubmit,
	vehicle,
	lookups,
	isLoading = false,
}: VehicleFormModalProps) {
	const [form, setForm] = useState<FormState>(() => buildInitialState(vehicle))

	useEffect(() => {
		if (isOpen) setForm(buildInitialState(vehicle))
	}, [isOpen, vehicle])

	const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
		setForm(prev => ({ ...prev, [key]: value }))

	const modelOptions = toOptions(
		lookups.models.filter(item => {
			const brandId = getBrandId(item.brand)
			return !brandId || brandId === form.brand
		}),
	)

	const year = Number(form.year)
	const doors = Number(form.doors)
	const imageCount = form.existingImages.length + form.newImages.length

	const isValid =
		!!form.brand &&
		!!form.model &&
		!!form.category &&
		!!form.city &&
		year >= MIN_YEAR &&
		year <= new Date().getFullYear() + 1 &&
		Number(form.pricePerDay) > 0 &&
		Number(form.seats) >= 1 &&
		doors >= 2 &&
		doors <= 8 &&
		!!form.type.trim() &&
		imageCount > 0

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!isValid || isLoading) return

		const { featuresText, ...values } = form
		onSubmit({
			...values,
			type: values.type.trim(),
			description: values.description.trim(),
			features: featuresText
				.split(',')
				.map(feature => feature.trim())
				.filter(Boolean),
		})
	}

	return (
		<AdminModal
			isOpen={isOpen}
			onClose={onClose}
			title={vehicle ? 'Edit vehicle' : 'Add vehicle'}
			icon={<Car size={20} />}
			size='lg'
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
						{vehicle ? 'Save changes' : 'Create vehicle'}
					</AdminButton>
				</>
			}
		>
			<div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
				<AdminField label='Brand' required as='div'>
					<DropdownInput
						portal
						label='Brand'
						options={toOptions(lookups.brands)}
						selected={form.brand}
						disabled={isLoading}
						onSelect={value =>
							setForm(prev => ({ ...prev, brand: value, model: '' }))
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
						onSelect={value => setField('model', value)}
					/>
				</AdminField>

				<AdminField label='Category' required as='div'>
					<DropdownInput
						portal
						label='Category'
						options={toOptions(lookups.categories)}
						selected={form.category}
						disabled={isLoading}
						onSelect={value => setField('category', value)}
					/>
				</AdminField>

				<AdminField label='Current city' required as='div'>
					<DropdownInput
						portal
						label='City'
						options={toOptions(lookups.cities)}
						selected={form.city}
						disabled={isLoading}
						onSelect={value => setField('city', value)}
					/>
				</AdminField>

				<AdminField label='Year' required>
					<input
						type='number'
						className={adminInputClass}
						value={form.year}
						disabled={isLoading}
						onChange={event => setField('year', event.target.value)}
					/>
				</AdminField>

				<AdminField label='Price per day' required>
					<input
						type='number'
						min={0}
						step='0.01'
						className={adminInputClass}
						value={form.pricePerDay}
						disabled={isLoading}
						onChange={event => setField('pricePerDay', event.target.value)}
					/>
				</AdminField>

				<AdminField label='Seats' required>
					<input
						type='number'
						min={1}
						className={adminInputClass}
						value={form.seats}
						disabled={isLoading}
						onChange={event => setField('seats', event.target.value)}
					/>
				</AdminField>

				<AdminField label='Doors' required>
					<input
						type='number'
						min={2}
						max={8}
						className={adminInputClass}
						value={form.doors}
						disabled={isLoading}
						onChange={event => setField('doors', event.target.value)}
					/>
				</AdminField>

				<AdminField label='Transmission' as='div'>
					<DropdownInput
						portal
						label='Transmission'
						options={TRANSMISSION_OPTIONS}
						selected={form.transmission}
						disabled={isLoading}
						onSelect={value => setField('transmission', value as Transmission)}
					/>
				</AdminField>

				<AdminField label='Fuel type' as='div'>
					<DropdownInput
						portal
						label='Fuel type'
						options={FUEL_TYPE_OPTIONS}
						selected={form.fuelType}
						disabled={isLoading}
						onSelect={value => setField('fuelType', value as FuelType)}
					/>
				</AdminField>

				<AdminField label='Vehicle type' required>
					<input
						type='text'
						className={adminInputClass}
						value={form.type}
						disabled={isLoading}
						placeholder='car'
						onChange={event => setField('type', event.target.value)}
					/>
				</AdminField>

				<AdminField label='Features (comma separated)'>
					<input
						type='text'
						className={adminInputClass}
						value={form.featuresText}
						disabled={isLoading}
						placeholder='Bluetooth, Cruise control, Heated seats'
						onChange={event => setField('featuresText', event.target.value)}
					/>
				</AdminField>
			</div>

			<AdminField label='Description'>
				<textarea
					className={textareaClass}
					value={form.description}
					disabled={isLoading}
					onChange={event => setField('description', event.target.value)}
				/>
			</AdminField>

			<AdminField
				label={`Images (${imageCount}/${MAX_IMAGES}, max 4MB each)`}
				required
				as='div'
			>
				<ImageUploader
					existing={form.existingImages}
					files={form.newImages}
					max={MAX_IMAGES}
					disabled={isLoading}
					onRemoveExisting={url =>
						setField(
							'existingImages',
							form.existingImages.filter(image => image !== url),
						)
					}
					onAddFiles={files =>
						setField('newImages', [...form.newImages, ...files])
					}
					onRemoveFile={index =>
						setField(
							'newImages',
							form.newImages.filter((_, position) => position !== index),
						)
					}
				/>
			</AdminField>

			<div className='flex items-center justify-between rounded-xl border border-border-main bg-main-bg px-4 py-3'>
				<div>
					<p className='text-sm font-semibold text-text-main'>
						Available for rent
					</p>
					<p className='text-xs text-text-muted'>
						Unavailable vehicles cannot be booked.
					</p>
				</div>
				<button
					type='button'
					role='switch'
					aria-checked={form.isAvailable}
					disabled={isLoading}
					onClick={() => setField('isAvailable', !form.isAvailable)}
					className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
						form.isAvailable ? 'bg-primary' : 'bg-border-strong'
					}`}
				>
					<span
						className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
							form.isAvailable ? 'translate-x-5' : ''
						}`}
					/>
				</button>
			</div>
		</AdminModal>
	)
}
