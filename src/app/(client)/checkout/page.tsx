'use client'

import Loading from '@/src/app/loading'
import { FormInput } from '@/src/components/ui/formFields'
import api from '@/src/lib/api'
import {
	formatCardNumber,
	formatExpiryDate,
	getCardBrand,
	isValidCvc,
	isValidExpiry,
	isValidLuhn,
} from '@/src/utils/card'
import { formatDateToEuropean } from '@/src/utils/dateFormat'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
	AlertCircle,
	Calendar,
	CheckCircle2,
	CreditCard,
	Loader2,
	Lock,
	MapPin,
	ShieldCheck,
	Tag,
	X,
} from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChangeEvent, FormEvent, useState } from 'react'

export default function CheckoutPage() {
	const searchParams = useSearchParams()
	const router = useRouter()
	const queryClient = useQueryClient()
	const bookingId = searchParams.get('id') as string

	const [cardholderName, setCardholderName] = useState('')
	const [cardNumber, setCardNumber] = useState('')
	const [expiryDate, setExpiryDate] = useState('')
	const [cvc, setCvc] = useState('')
	const [promoCodeInput, setPromoCodeInput] = useState('')
	const [promoError, setPromoError] = useState<string | undefined>()
	const [errors, setErrors] = useState<{
		cardholderName?: string
		cardNumber?: string
		expiryDate?: string
		cvc?: string
		form?: string
	}>({})
	const [paymentSuccess, setPaymentSuccess] = useState(false)

	const {
		data: booking,
		isLoading,
		isError,
	} = useQuery({
		queryKey: ['booking', bookingId],
		queryFn: async () => {
			const { data } = await api.get(`/bookings/${bookingId}`)
			return data.data ?? data
		},
		enabled: Boolean(bookingId),
	})

	const { mutateAsync: applyPromoCode, isPending: isApplyingPromo } =
		useMutation({
			mutationFn: async (code?: string) => {
				try {
					const { data } = await api.patch(
						`/bookings/${bookingId}/apply-promo`,
						{
							promoCode: code,
						},
					)
					return data.data ?? data
				} catch (error: any) {
					const message = error?.response?.data?.message
					const errorMessage = Array.isArray(message)
						? message.join(', ')
						: message || 'Invalid or expired promo code.'

					setPromoError(errorMessage)
					throw new Error(errorMessage)
				}
			},
			onSuccess: () => {
				setPromoError(undefined)
				setPromoCodeInput('')
				queryClient.invalidateQueries({ queryKey: ['booking', bookingId] })
				queryClient.invalidateQueries({ queryKey: ['my-bookings'] })
			},
		})

	const { mutateAsync: confirmPayment, isPending: isSubmitting } = useMutation({
		mutationFn: async () => {
			const { data } = await api.patch(`/bookings/${bookingId}/confirm-payment`)
			return data.data ?? data
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['booking', bookingId] })
			queryClient.invalidateQueries({ queryKey: ['my-bookings'] })
		},
	})

	const cardBrand = getCardBrand(cardNumber)
	const isAmex = cardBrand === 'American Express'

	const handleCardNumberChange = (e: ChangeEvent<HTMLInputElement>) => {
		setCardNumber(formatCardNumber(e.target.value))
		if (errors.cardNumber) {
			setErrors(prev => ({ ...prev, cardNumber: undefined }))
		}
	}

	const handleExpiryChange = (e: ChangeEvent<HTMLInputElement>) => {
		setExpiryDate(formatExpiryDate(e.target.value))
		if (errors.expiryDate) {
			setErrors(prev => ({ ...prev, expiryDate: undefined }))
		}
	}

	const handleCvcChange = (e: ChangeEvent<HTMLInputElement>) => {
		const maxLen = isAmex ? 4 : 3
		const digits = e.target.value.replace(/\D/g, '').slice(0, maxLen)
		setCvc(digits)
		if (errors.cvc) {
			setErrors(prev => ({ ...prev, cvc: undefined }))
		}
	}

	const handleApplyPromo = async () => {
		const trimmed = promoCodeInput.trim().toUpperCase()
		if (!trimmed) {
			setPromoError('Enter a promo code first.')
			return
		}
		await applyPromoCode(trimmed)
	}

	const handleRemovePromo = async () => {
		await applyPromoCode(undefined)
	}

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault()

		const nextErrors: typeof errors = {}

		if (!cardholderName.trim()) {
			nextErrors.cardholderName = 'Cardholder name is required.'
		}

		if (!isValidLuhn(cardNumber)) {
			nextErrors.cardNumber = 'Please enter a valid card number.'
		}

		if (!isValidExpiry(expiryDate)) {
			nextErrors.expiryDate = 'Enter a valid future expiration date (MM/YY).'
		}

		if (!isValidCvc(cvc, isAmex)) {
			nextErrors.cvc = isAmex
				? 'Enter a valid 4-digit security code.'
				: 'Enter a valid 3-digit security code.'
		}

		if (Object.keys(nextErrors).length > 0) {
			setErrors(nextErrors)
			return
		}

		try {
			await confirmPayment()
			setCardNumber('')
			setExpiryDate('')
			setCvc('')
			setPaymentSuccess(true)
		} catch (error: any) {
			const message = error?.response?.data?.message
			setErrors({
				form: Array.isArray(message)
					? message.join(', ')
					: message || 'Payment failed. Please try again.',
			})
		}
	}

	if (!bookingId) {
		return (
			<div className='container-responsive mx-auto max-w-lg px-4 py-16 text-center font-work-sans'>
				<div className='rounded-2xl border border-red-500/30 bg-red-500/10 p-8'>
					<AlertCircle size={40} className='mx-auto mb-3 text-red-500' />
					<h1 className='text-xl font-bold text-text-main'>
						Missing Booking ID
					</h1>
					<p className='mt-2 text-sm text-text-muted'>
						No booking reference was provided in the query string.
					</p>
				</div>
			</div>
		)
	}

	if (isLoading) return <Loading />

	if (isError || !booking) {
		return (
			<div className='container-responsive mx-auto max-w-lg px-4 py-16 text-center font-work-sans'>
				<div className='rounded-2xl border border-red-500/30 bg-red-500/10 p-8'>
					<AlertCircle size={40} className='mx-auto mb-3 text-red-500' />
					<h1 className='text-xl font-bold text-text-main'>
						Booking Not Found
					</h1>
					<p className='mt-2 text-sm text-text-muted'>
						This payment session is invalid or the booking does not exist.
					</p>
				</div>
			</div>
		)
	}

	const vehicle = booking.vehicle
	const brandName =
		typeof vehicle?.brand === 'object' ? vehicle.brand?.name : ''
	const modelName =
		typeof vehicle?.model === 'object' ? vehicle.model?.name : ''
	const vehicleTitle = `${brandName} ${modelName}`.trim() || 'Vehicle Rental'

	const pickupName =
		typeof booking.pickupCity === 'object' ? booking.pickupCity?.name : ''
	const returnName =
		typeof booking.returnCity === 'object' ? booking.returnCity?.name : ''

	const formattedStart = formatDateToEuropean(booking.startDate)
	const formattedEnd = formatDateToEuropean(booking.endDate)

	const appliedPromoCode =
		typeof booking.promoCode === 'object'
			? booking.promoCode?.code
			: booking.promoCode
	const discountAmount = Number(booking.discountAmount ?? 0)

	if (paymentSuccess || booking.status === 'CONFIRMED') {
		return (
			<div className='container-responsive mx-auto max-w-xl px-4 py-16 font-work-sans'>
				<div className='space-y-6 rounded-2xl border border-border-main bg-card-bg p-8 text-center shadow-lg backdrop-blur-xl'>
					<div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15 text-green-500'>
						<CheckCircle2 size={36} />
					</div>
					<div>
						<h1 className='text-2xl font-extrabold text-text-main'>
							Payment Confirmed
						</h1>
						<p className='mt-2 text-sm text-text-muted'>
							Your reservation for{' '}
							<span className='font-semibold text-text-main'>
								{vehicleTitle}
							</span>{' '}
							is now confirmed. No card details were stored.
						</p>
					</div>

					<div className='space-y-2 rounded-xl border border-border-main bg-main-bg p-4 text-left text-sm'>
						<div className='flex justify-between'>
							<span className='text-text-muted'>Booking Reference:</span>
							<span className='font-mono font-semibold text-text-main'>
								{booking._id.slice(0, 8).toUpperCase()}
							</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-text-muted'>Amount Paid:</span>
							<span className='font-bold text-primary'>
								${Number(booking.totalPrice).toFixed(2)}
							</span>
						</div>
					</div>

					<div className='flex flex-col gap-3 sm:flex-row'>
						<button
							type='button'
							onClick={() => router.push('/account/bookings')}
							className='w-full cursor-pointer rounded-xl bg-primary py-3.5 font-bold text-white shadow-lg shadow-primary/25 transition-all hover:bg-primary-hover'
						>
							View My Bookings
						</button>
					</div>
				</div>
			</div>
		)
	}

	if (booking.status !== 'PENDING') {
		return (
			<div className='container-responsive mx-auto max-w-lg px-4 py-16 text-center font-work-sans'>
				<div className='rounded-2xl border border-amber-500/30 bg-amber-500/10 p-8'>
					<AlertCircle size={40} className='mx-auto mb-3 text-amber-500' />
					<h1 className='text-xl font-bold text-text-main'>
						Payment Unavailable
					</h1>
					<p className='mt-2 text-sm text-text-muted'>
						This booking cannot be paid because its current status is{' '}
						<span className='font-semibold text-text-main'>
							{booking.status}
						</span>
						.
					</p>
				</div>
			</div>
		)
	}

	return (
		<div className='container-responsive mx-auto max-w-4xl px-4 py-10 font-work-sans'>
			<div className='mb-8 flex items-center justify-between'>
				<div>
					<h1 className='text-3xl font-extrabold tracking-tight text-text-main'>
						Secure Checkout
					</h1>
					<p className='mt-1 text-sm text-text-muted'>
						Complete your payment to confirm your reservation.
					</p>
				</div>
				<div className='hidden items-center gap-2 rounded-full border border-border-main bg-card-bg px-4 py-2 text-xs font-semibold text-text-muted sm:flex'>
					<Lock size={14} className='text-primary' />
					Simulated Encrypted Session
				</div>
			</div>

			{errors.form && (
				<div className='mb-6 flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500'>
					<AlertCircle size={20} className='shrink-0' />
					<span>{errors.form}</span>
				</div>
			)}

			<div className='grid grid-cols-1 items-start gap-8 lg:grid-cols-12'>
				<form
					onSubmit={handleSubmit}
					noValidate
					className='space-y-5 rounded-2xl border border-border-main bg-card-bg p-6 shadow-lg backdrop-blur-xl sm:p-8 lg:col-span-7'
				>
					<div className='flex items-center justify-between border-b border-border-main pb-4'>
						<h2 className='flex items-center gap-2 text-lg font-bold text-text-main'>
							<CreditCard size={18} className='text-primary' />
							Card Details
						</h2>
						<span className='rounded-lg border border-border-main bg-main-bg px-2.5 py-1 text-xs font-bold text-text-muted'>
							{cardBrand}
						</span>
					</div>

					<FormInput
						label='Cardholder Name'
						placeholder='John Doe'
						value={cardholderName}
						onChange={e => {
							setCardholderName(e.target.value)
							if (errors.cardholderName) {
								setErrors(prev => ({ ...prev, cardholderName: undefined }))
							}
						}}
						error={errors.cardholderName}
						autoComplete='off'
					/>

					<FormInput
						label='Card Number'
						placeholder='0000 0000 0000 0000'
						value={cardNumber}
						onChange={handleCardNumberChange}
						error={errors.cardNumber}
						autoComplete='off'
						inputMode='numeric'
					/>

					<div className='grid grid-cols-2 gap-4'>
						<FormInput
							label='Expiration Date'
							placeholder='MM/YY'
							value={expiryDate}
							onChange={handleExpiryChange}
							error={errors.expiryDate}
							autoComplete='off'
							inputMode='numeric'
						/>

						<FormInput
							label='CVC / CVV'
							type='password'
							placeholder={isAmex ? '1234' : '123'}
							value={cvc}
							onChange={handleCvcChange}
							error={errors.cvc}
							autoComplete='off'
							inputMode='numeric'
						/>
					</div>

					<p className='flex items-center gap-2 rounded-xl border border-border-main bg-main-bg/60 p-3 text-xs text-text-muted'>
						<ShieldCheck size={16} className='shrink-0 text-primary' />
						This is a payment mockup. Card information is validated locally and
						is never transmitted to or stored on any server.
					</p>

					<button
						type='submit'
						disabled={isSubmitting}
						className='mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-bold text-white shadow-lg shadow-primary/25 transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50'
					>
						{isSubmitting ? (
							<>
								<Loader2 size={20} className='animate-spin' />
								Processing Payment...
							</>
						) : (
							`Pay $${Number(booking.totalPrice).toFixed(2)}`
						)}
					</button>
				</form>

				<aside className='space-y-5 rounded-2xl border border-border-main bg-card-bg p-6 shadow-lg backdrop-blur-xl sm:p-7 lg:sticky lg:top-6 lg:col-span-5'>
					<h2 className='flex items-center justify-between border-b border-border-main pb-4 text-lg font-bold text-text-main'>
						<span>Order Summary</span>
						<ShieldCheck size={20} className='text-primary' />
					</h2>

					<div>
						<h3 className='text-lg font-extrabold text-text-main'>
							{vehicleTitle}
						</h3>
						<p className='mt-1 font-mono text-xs text-text-muted'>
							Ref: {booking._id.slice(0, 8).toUpperCase()}
						</p>
					</div>

					<div className='space-y-3 border-t border-border-main pt-4 text-sm text-text-muted'>
						<div className='flex items-start gap-2.5'>
							<Calendar size={16} className='mt-0.5 shrink-0 text-primary' />
							<div>
								<p className='font-semibold text-text-main'>Rental Period</p>
								<p className='text-xs'>
									{formattedStart} – {formattedEnd}
								</p>
							</div>
						</div>

						<div className='flex items-start gap-2.5'>
							<MapPin size={16} className='mt-0.5 shrink-0 text-primary' />
							<div>
								<p className='font-semibold text-text-main'>Route</p>
								<p className='text-xs'>
									{pickupName} → {returnName}
								</p>
							</div>
						</div>
					</div>

					<div className='border-t border-border-main pt-4'>
						{appliedPromoCode ? (
							<div className='flex items-center justify-between rounded-xl border border-green-500/30 bg-green-500/10 px-3.5 py-2.5 text-sm'>
								<div className='flex items-center gap-2 text-green-500'>
									<Tag size={15} />
									<span className='font-mono font-bold'>
										{appliedPromoCode}
									</span>
								</div>
								<button
									type='button'
									onClick={handleRemovePromo}
									disabled={isApplyingPromo}
									className='cursor-pointer text-text-muted transition-colors hover:text-red-500 disabled:opacity-50'
									aria-label='Remove promo code'
								>
									{isApplyingPromo ? (
										<Loader2 size={15} className='animate-spin' />
									) : (
										<X size={15} />
									)}
								</button>
							</div>
						) : (
							<div className='space-y-2'>
								<div className='flex items-start gap-2'>
									<div className='flex-1'>
										<FormInput
											label='Promo Code'
											placeholder='SUMMER2026'
											value={promoCodeInput}
											onChange={e => {
												setPromoCodeInput(e.target.value.toUpperCase())
												if (promoError) setPromoError(undefined)
											}}
											error={promoError}
											autoComplete='off'
										/>
									</div>
									<button
										type='button'
										onClick={handleApplyPromo}
										disabled={isApplyingPromo || !promoCodeInput.trim()}
										className='mt-7 cursor-pointer rounded-xl border border-border-main bg-main-bg px-4 py-3 text-sm font-bold text-text-main transition-all hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50'
									>
										{isApplyingPromo ? (
											<Loader2 size={16} className='animate-spin' />
										) : (
											'Apply'
										)}
									</button>
								</div>
							</div>
						)}
					</div>

					{Number(booking.oneWayFee) > 0 && (
						<div className='flex items-center justify-between border-t border-border-main pt-4 text-sm text-primary'>
							<span>One-way fee:</span>
							<span className='font-bold'>
								${Number(booking.oneWayFee).toFixed(2)}
							</span>
						</div>
					)}

					{discountAmount > 0 && (
						<div className='flex items-center justify-between border-t border-border-main pt-4 text-sm text-green-500'>
							<span>Promo discount:</span>
							<span className='font-bold'>-${discountAmount.toFixed(2)}</span>
						</div>
					)}

					<div className='flex items-center justify-between rounded-xl border-t border-border-main bg-ui-hover/50 p-4'>
						<span className='text-base font-bold text-text-main'>
							Total Due:
						</span>
						<span className='text-2xl font-black text-primary'>
							${Number(booking.totalPrice).toFixed(2)}
						</span>
					</div>
				</aside>
			</div>
		</div>
	)
}
