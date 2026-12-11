'use client'

import Loading from '@/src/app/loading'
import api from '@/src/lib/api'
import {
	formatCardNumber,
	formatExpiryDate,
	getCardBrand,
	isValidCvc,
	isValidExpiry,
	isValidLuhn,
} from '@/src/utils/card'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
	AlertCircle,
	CheckCircle2,
	CreditCard,
	Loader2,
	Lock,
	ShieldCheck,
} from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChangeEvent, SubmitEvent, useState } from 'react'

export default function CancellationCheckoutPage() {
	const searchParams = useSearchParams()
	const router = useRouter()
	const queryClient = useQueryClient()
	const bookingId = searchParams.get('id') as string

	const [cardholderName, setCardholderName] = useState('')
	const [cardNumber, setCardNumber] = useState('')
	const [expiryDate, setExpiryDate] = useState('')
	const [cvc, setCvc] = useState('')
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

	const { mutateAsync: payCancellationFee, isPending: isSubmitting } =
		useMutation({
			mutationFn: async () => {
				const { data } = await api.patch(
					`/bookings/${bookingId}/pay-cancellation`,
				)
				return data.data ?? data
			},
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: ['booking', bookingId] })
				queryClient.invalidateQueries({ queryKey: ['user-bookings'] })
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

	const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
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
			await payCancellationFee()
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

	if (
		paymentSuccess ||
		booking.cancellationFeePaid ||
		booking.status === 'CANCELLED'
	) {
		return (
			<div className='container-responsive mx-auto max-w-xl px-4 py-16 font-work-sans'>
				<div className='space-y-6 rounded-2xl border border-border-main bg-card-bg p-8 text-center shadow-lg backdrop-blur-xl'>
					<div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15 text-green-500'>
						<CheckCircle2 size={36} />
					</div>
					<div>
						<h1 className='text-2xl font-extrabold text-text-main'>
							Cancellation Confirmed
						</h1>
						<p className='mt-2 text-sm text-text-muted'>
							The cancellation fee for{' '}
							<span className='font-semibold text-text-main'>
								{vehicleTitle}
							</span>{' '}
							has been paid and your booking is now cancelled. No card details
							were stored.
						</p>
					</div>

					<div className='rounded-xl border border-border-main bg-main-bg p-4 text-left text-sm space-y-2'>
						<div className='flex justify-between'>
							<span className='text-text-muted'>Booking Reference:</span>
							<span className='font-mono font-semibold text-text-main'>
								{booking._id.slice(0, 8).toUpperCase()}
							</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-text-muted'>Cancellation Fee Paid:</span>
							<span className='font-bold text-primary'>
								${Number(booking.cancellationFee).toFixed(2)}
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

	return (
		<div className='container-responsive mx-auto max-w-4xl px-4 py-10 font-work-sans'>
			<div className='mb-8 flex items-center justify-between'>
				<div>
					<h1 className='text-3xl font-extrabold tracking-tight text-text-main'>
						Cancellation Fee Checkout
					</h1>
					<p className='mt-1 text-sm text-text-muted'>
						Complete your payment of the cancellation fee to finalize your
						cancellation.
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

					<div>
						<label className='block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2'>
							Cardholder Name
						</label>
						<input
							type='text'
							placeholder='John Doe'
							value={cardholderName}
							onChange={e => {
								setCardholderName(e.target.value)
								if (errors.cardholderName) {
									setErrors(prev => ({ ...prev, cardholderName: undefined }))
								}
							}}
							className='w-full rounded-xl border border-border-main bg-main-bg px-4 py-3 text-sm text-text-main focus:border-primary focus:outline-none'
						/>
						{errors.cardholderName && (
							<p className='mt-1 text-xs text-red-500'>
								{errors.cardholderName}
							</p>
						)}
					</div>

					<div>
						<label className='block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2'>
							Card Number
						</label>
						<input
							type='text'
							placeholder='0000 0000 0000 0000'
							value={cardNumber}
							onChange={handleCardNumberChange}
							inputMode='numeric'
							className='w-full rounded-xl border border-border-main bg-main-bg px-4 py-3 text-sm text-text-main focus:border-primary focus:outline-none'
						/>
						{errors.cardNumber && (
							<p className='mt-1 text-xs text-red-500'>{errors.cardNumber}</p>
						)}
					</div>

					<div className='grid grid-cols-2 gap-4'>
						<div>
							<label className='block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2'>
								Expiration Date
							</label>
							<input
								type='text'
								placeholder='MM/YY'
								value={expiryDate}
								onChange={handleExpiryChange}
								inputMode='numeric'
								className='w-full rounded-xl border border-border-main bg-main-bg px-4 py-3 text-sm text-text-main focus:border-primary focus:outline-none'
							/>
							{errors.expiryDate && (
								<p className='mt-1 text-xs text-red-500'>{errors.expiryDate}</p>
							)}
						</div>

						<div>
							<label className='block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2'>
								CVC / CVV
							</label>
							<input
								type='password'
								placeholder={isAmex ? '1234' : '123'}
								value={cvc}
								onChange={handleCvcChange}
								inputMode='numeric'
								className='w-full rounded-xl border border-border-main bg-main-bg px-4 py-3 text-sm text-text-main focus:border-primary focus:outline-none'
							/>
							{errors.cvc && (
								<p className='mt-1 text-xs text-red-500'>{errors.cvc}</p>
							)}
						</div>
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
								Processing Fee...
							</>
						) : (
							`Pay Cancellation Fee ($${Number(booking.cancellationFee).toFixed(2)})`
						)}
					</button>
				</form>

				<aside className='space-y-5 rounded-2xl border border-border-main bg-card-bg p-6 shadow-lg backdrop-blur-xl sm:p-7 lg:sticky lg:top-6 lg:col-span-5'>
					<h2 className='flex items-center justify-between border-b border-border-main pb-4 text-lg font-bold text-text-main'>
						<span>Cancellation Summary</span>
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

					<div className='flex items-center justify-between rounded-xl border-t border-border-main bg-ui-hover/50 p-4'>
						<span className='text-base font-bold text-text-main'>Fee Due:</span>
						<span className='text-2xl font-black text-primary'>
							${Number(booking.cancellationFee).toFixed(2)}
						</span>
					</div>
				</aside>
			</div>
		</div>
	)
}
