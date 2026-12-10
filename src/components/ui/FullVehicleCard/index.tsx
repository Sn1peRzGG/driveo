'use client'

import { useUserActions } from '@/src/hooks/useUserActions'
import api, { BASE_URL } from '@/src/lib/api'
import { Vehicle } from '@/src/types/vehicle'
import { formatDateToEuropean } from '@/src/utils/dateFormat'
import { useQuery } from '@tanstack/react-query'
import {
	AlertTriangle,
	Check,
	ChevronLeft,
	ChevronRight,
	Heart,
	Info,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { DoorsIcon, FuelIcon, GearboxIcon, SeatIcon } from '../VehicleIcons'

export default function FullVehicleCard(vehicle: Vehicle) {
	const carFeatures = vehicle.features?.length > 0 ? vehicle.features : []

	const isDeleted = Boolean(vehicle.isDeleted)
	const isUnavailable = isDeleted || vehicle.isAvailable === false

	const [selectedImage, setSelectedImage] = useState(vehicle.images[0])
	const [direction, setDirection] = useState<'left' | 'right'>('right')
	const { isInSaved, isLoadingSaved, loadingStates, toggleSaved } =
		useUserActions()

	const isSaved = isInSaved(vehicle._id)
	const isSaving = loadingStates[vehicle._id] === 'saved'

	const { data: myBookings = [] } = useQuery<any[]>({
		queryKey: ['user-bookings'],
		queryFn: async () => {
			const { data } = await api.get('/bookings/my')
			return data.data ?? data
		},
		retry: false,
	})

	const existingUserBooking = myBookings.find(
		b =>
			(typeof b.vehicle === 'string' ? b.vehicle : b.vehicle?._id) ===
				vehicle._id && ['CONFIRMED', 'ACTIVE'].includes(b.status),
	)

	const currentIndex = vehicle.images.indexOf(selectedImage)

	const handleImageChange = (newImg: string, dir: 'left' | 'right') => {
		if (newImg === selectedImage) return
		setDirection(dir)
		setSelectedImage(newImg)
	}

	const handleToggleSaved = (e: React.MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		if (isUnavailable) return
		toggleSaved(vehicle._id)
	}

	const handlePrev = (e?: React.MouseEvent) => {
		e?.stopPropagation()
		const newIndex =
			(currentIndex - 1 + vehicle.images.length) % vehicle.images.length
		handleImageChange(vehicle.images[newIndex], 'left')
	}

	const handleNext = (e?: React.MouseEvent) => {
		e?.stopPropagation()
		const newIndex = (currentIndex + 1) % vehicle.images.length
		handleImageChange(vehicle.images[newIndex], 'right')
	}

	return (
		<div className='grid grid-cols-1 lg:grid-cols-2 gap-10 w-full max-w-7xl mx-auto p-4 md:p-6'>
			<div className='flex flex-col gap-6'>
				<div>
					<h1 className='text-3xl md:text-4xl font-bold text-text-main tracking-tight'>
						{vehicle.brand.name} {vehicle.model.name} {vehicle.year}
					</h1>
					<div className='flex flex-row items-baseline gap-1 mt-2'>
						<span className='text-primary text-3xl font-bold'>
							${vehicle.pricePerDay}
						</span>
						<span className='text-base text-text-muted'>/ day</span>
					</div>
				</div>

				<div className='relative h-75 md:h-95 w-full flex items-center justify-center overflow-hidden rounded-3xl bg-linear-to-b from-card-bg to-card-bg/50 border border-border-main p-4 shadow-xl backdrop-blur-xl group'>
					{vehicle.images.map((img, idx) => {
						const isSelected = img === selectedImage
						return (
							<div
								key={idx}
								className={`absolute inset-4 flex items-center justify-center transition-all duration-500 ease-out will-change-transform ${
									isSelected
										? 'opacity-100 scale-100 translate-x-0 pointer-events-auto'
										: direction === 'right'
											? 'opacity-0 scale-105 -translate-x-4 pointer-events-none'
											: 'opacity-0 scale-105 translate-x-4 pointer-events-none'
								}`}
							>
								<Image
									src={`${BASE_URL}${img}`}
									alt={`${vehicle.brand.name} ${vehicle.model.name}`}
									fill
									className='object-contain p-2 transition-transform duration-700 ease-out group-hover:scale-105 drag-none select-none'
									sizes='(max-width: 1024px) 100vw, 50vw'
									loading={idx === 0 ? 'eager' : 'lazy'}
									priority={idx === 0}
								/>
							</div>
						)
					})}

					<div className='absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-3xl' />

					{vehicle.images.length > 1 && (
						<>
							<button
								onClick={handlePrev}
								className='absolute left-4 top-1/2 -translate-y-1/2 bg-card-bg/70 hover:bg-card-bg backdrop-blur-xl border border-border-main hover:border-primary/50 text-text-main w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-lg hover:scale-110 active:scale-95 z-20 cursor-pointer opacity-85 group-hover:opacity-100'
								aria-label='Previous image'
							>
								<ChevronLeft className='w-6 h-6 transition-transform hover:-translate-x-0.5' />
							</button>
							<button
								onClick={handleNext}
								className='absolute right-4 top-1/2 -translate-y-1/2 bg-card-bg/70 hover:bg-card-bg backdrop-blur-xl border border-border-main hover:border-primary/50 text-text-main w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-lg hover:scale-110 active:scale-95 z-20 cursor-pointer opacity-85 group-hover:opacity-100'
								aria-label='Next image'
							>
								<ChevronRight className='w-6 h-6 transition-transform hover:translate-x-0.5' />
							</button>

							<div className='absolute bottom-4 right-4 px-3 py-1 bg-card-bg/80 backdrop-blur-md border border-border-main text-text-muted text-xs font-semibold rounded-xl shadow-md pointer-events-none tabular-nums tracking-wider z-20'>
								{currentIndex + 1} / {vehicle.images.length}
							</div>
						</>
					)}
				</div>

				<div className='grid grid-cols-3 gap-4'>
					{vehicle.images.slice(0, 3).map((img, index) => {
						const isSelected = selectedImage === img
						return (
							<button
								key={index}
								onClick={() =>
									handleImageChange(
										img,
										index > currentIndex ? 'right' : 'left',
									)
								}
								className={`relative h-20 md:h-24 rounded-2xl overflow-hidden border-2 transition-all duration-300 cursor-pointer group/thumb ${
									isSelected
										? 'border-primary ring-4 ring-primary/15 shadow-md scale-[1.02]'
										: 'border-border-main hover:border-border-strong opacity-75 hover:opacity-100'
								}`}
							>
								<Image
									src={`${BASE_URL}${img}`}
									alt={`Vehicle preview ${index + 1}`}
									fill
									className='object-contain p-1 transition-transform duration-500 group-hover/thumb:scale-110 drag-none'
									sizes='(max-width: 1024px) 33vw, 20vw'
									loading='eager'
								/>
								{isSelected && (
									<div className='absolute inset-0 bg-primary/10 transition-colors pointer-events-none' />
								)}
							</button>
						)
					})}
				</div>
			</div>

			<div className='flex flex-col gap-6'>
				{isUnavailable && (
					<div
						role='status'
						className='flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-text-main'
					>
						<AlertTriangle
							size={20}
							className='mt-0.5 shrink-0 text-amber-500'
						/>
						<div className='space-y-0.5'>
							<p className='font-semibold text-text-main'>
								{isDeleted
									? 'This vehicle has been removed from the catalog'
									: 'This vehicle is currently unavailable'}
							</p>
							<p className='text-text-muted'>
								{isDeleted
									? 'New rentals are disabled for this vehicle, though existing booking records remain accessible.'
									: 'This vehicle cannot be booked right now. Please check back later or browse other available vehicles.'}
							</p>
						</div>
					</div>
				)}

				{existingUserBooking && (
					<div className='flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-4 text-sm text-text-main'>
						<div className='flex items-center gap-3'>
							<Info size={20} className='shrink-0 text-primary' />
							<span>
								You have an active or upcoming confirmed booking for this
								vehicle ({formatDateToEuropean(existingUserBooking.startDate)} –{' '}
								{formatDateToEuropean(existingUserBooking.endDate)}
								).
							</span>
						</div>
						<Link
							href='/account/bookings'
							className='font-bold text-primary hover:underline whitespace-nowrap'
						>
							View
						</Link>
					</div>
				)}

				<div>
					<h2 className='text-xl font-bold mb-4 text-text-main'>
						Technical Specification
					</h2>
					<div className='grid grid-cols-2 gap-4'>
						<SpecCard
							title='Gear Box'
							value={
								vehicle.transmission
									? vehicle.transmission.charAt(0).toUpperCase() +
										vehicle.transmission.slice(1).toLowerCase()
									: ''
							}
							icon={<GearboxIcon />}
						/>
						<SpecCard
							title='Fuel'
							value={
								vehicle.fuelType
									? vehicle.fuelType.charAt(0).toUpperCase() +
										vehicle.fuelType.slice(1).toLowerCase()
									: ''
							}
							icon={<FuelIcon />}
						/>
						<SpecCard
							title='Doors'
							value={vehicle.doors.toString()}
							icon={<DoorsIcon />}
						/>
						<SpecCard
							title='Seats'
							value={vehicle.seats.toString()}
							icon={<SeatIcon />}
						/>
					</div>
				</div>

				{vehicle.description && (
					<div>
						<h2 className='text-xl font-bold mb-2 text-text-main'>
							Description
						</h2>
						<p className='text-sm text-text-muted leading-relaxed bg-card-bg border border-border-main rounded-2xl p-4'>
							{vehicle.description}
						</p>
					</div>
				)}

				<div className='flex flex-row gap-5'>
					{isUnavailable ? (
						<button
							type='button'
							disabled
							aria-disabled='true'
							className='w-full py-4 bg-ui-active text-text-muted border border-border-main font-semibold text-lg rounded-xl flex items-center justify-center cursor-not-allowed opacity-70'
						>
							{isDeleted ? 'Vehicle Removed' : 'Unavailable for Rental'}
						</button>
					) : (
						<Link
							href={`/vehicles/${vehicle._id}/book`}
							className='w-full py-4 bg-primary hover:bg-primary-hover text-white font-semibold text-lg rounded-xl shadow-lg shadow-primary/25 transition-all duration-300 hover:scale-[1.01] flex items-center justify-center active:scale-[0.98]'
						>
							Rent a car
						</Link>
					)}
					<button
						type='button'
						onClick={handleToggleSaved}
						disabled={isLoadingSaved || isSaving || isUnavailable}
						aria-disabled={isUnavailable}
						aria-label={isSaved ? 'Remove from saved' : 'Add to saved'}
						aria-pressed={isSaved}
						className={`aspect-square shrink-0 flex items-center justify-center rounded-xl border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 ${
							isUnavailable
								? 'bg-ui-active border-border-main text-text-muted cursor-not-allowed'
								: isSaved
									? 'bg-primary/15 border-primary/40 text-primary shadow-sm shadow-primary/20 active:scale-95 cursor-pointer'
									: 'bg-ui-hover hover:bg-ui-active border-border-main text-text-muted hover:text-primary active:scale-95 cursor-pointer'
						}`}
					>
						<Heart
							className={`w-5 h-5 transition-transform duration-300 ${
								isSaved ? 'fill-primary scale-110' : ''
							} ${isSaving ? 'animate-pulse' : ''}`}
						/>
					</button>
				</div>

				{carFeatures.length > 0 && (
					<div>
						<h2 className='text-xl font-bold mb-4 text-text-main'>
							Car Equipment
						</h2>
						<div className='grid grid-cols-2 gap-y-3 gap-x-6'>
							{carFeatures.map((feature, idx) => (
								<div
									key={idx}
									className='flex items-center gap-3 text-sm text-text-muted'
								>
									<span className='flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs font-bold shrink-0'>
										<Check />
									</span>
									<span className='truncate'>{feature}</span>
								</div>
							))}
						</div>
					</div>
				)}
			</div>
		</div>
	)
}

function SpecCard({
	title,
	value,
	icon,
}: {
	title: string
	value: string
	icon: React.ReactNode
}) {
	return (
		<div className='flex items-center gap-4 p-4 bg-card-bg border border-border-main rounded-2xl transition-all duration-300 hover:border-primary/50 hover:shadow-md hover:-translate-y-0.5'>
			<div className='flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary shrink-0 transition-transform duration-300 group-hover:scale-110'>
				{icon}
			</div>
			<div className='flex flex-col'>
				<span className='text-xs font-medium text-text-muted uppercase tracking-wider'>
					{title}
				</span>
				<span className='text-base font-semibold text-text-main mt-0.5'>
					{value}
				</span>
			</div>
		</div>
	)
}
