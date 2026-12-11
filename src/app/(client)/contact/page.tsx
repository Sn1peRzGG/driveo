'use client'

import { contactItems } from '@/constants/contactItems'
import HeroSection from '@/src/components/HeroSection'
import {
	FormInput,
	FormSelect,
	FormTextarea,
} from '@/src/components/ui/formFields'
import { useCreateContact } from '@/src/hooks/useCreateContacts'
import { useUser } from '@/src/hooks/useUser'
import { CheckCircle2, Mail as MailIcon, Send, User } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'

const SUBJECT_OPTIONS = [
	{ value: 'reservation', label: 'Reservation & Booking Inquiry' },
	{ value: 'fleet', label: 'Vehicle Availability & Fleet' },
	{ value: 'billing', label: 'Billing & Deposit Question' },
	{ value: 'support', label: 'Roadside & Active Rental Support' },
	{ value: 'other', label: 'General Question' },
]

export default function ContactPage() {
	const { sendMessage, isSending } = useCreateContact()
	const { data: user } = useUser()
	const hasPrefilled = useRef(false)

	const [submitted, setSubmitted] = useState(false)
	const [formData, setFormData] = useState({
		name: '',
		email: '',
		subject: '',
		message: '',
	})

	const [errors, setErrors] = useState<{
		name?: string
		email?: string
		subject?: string
		message?: string
	}>({})

	useEffect(() => {
		if (user && !hasPrefilled.current) {
			const fullName =
				(
					user as {
						fullName?: string
						name?: string
						firstName?: string
						lastName?: string
					}
				).fullName ??
				(user as { name?: string }).name ??
				[
					(user as { firstName?: string }).firstName,
					(user as { lastName?: string }).lastName,
				]
					.filter(Boolean)
					.join(' ')

			setFormData(prev => ({
				...prev,
				name: prev.name || fullName || '',
				email: prev.email || user.email || '',
			}))
			hasPrefilled.current = true
		}
	}, [user])

	const getHref = (label: string, value: string) => {
		if (label === 'Email') return `mailto:${value}`
		if (label === 'Phone') return `tel:${value.replace(/\s+/g, '')}`
		if (label === 'Address')
			return `https://maps.google.com/?q=${encodeURIComponent(value)}`
		return undefined
	}

	const validate = () => {
		const newErrors: typeof errors = {}
		if (!formData.name.trim()) newErrors.name = 'Full name is required'
		if (!formData.email.trim()) {
			newErrors.email = 'Email address is required'
		} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
			newErrors.email = 'Please enter a valid email address'
		}
		if (!formData.subject) newErrors.subject = 'Please select a topic'
		if (!formData.message.trim()) {
			newErrors.message = 'Message cannot be empty'
		} else if (formData.message.trim().length < 10) {
			newErrors.message = 'Please enter at least 10 characters'
		}

		setErrors(newErrors)
		return Object.keys(newErrors).length === 0
	}

	const handleSubmit = (e: React.SubmitEvent) => {
		e.preventDefault()
		if (!validate()) return

		sendMessage(formData, {
			onSuccess: () => {
				setSubmitted(true)
			},
		})
	}

	return (
		<div className='container-responsive'>
			<div className='flex flex-col items-center justify-center text-center pt-8 md:pt-12 xl:pt-15'>
				<h1 className='text-3xl sm:text-4xl xl:text-5xl font-bold'>
					Contact Us
				</h1>
				<p className='mt-3 sm:mt-4 font-inter text-base text-text-muted max-w-xl'>
					Have a question about a reservation, vehicle availability, or our
					policies? Reach out and our team will get back to you shortly.
				</p>
			</div>

			<div className='py-8 md:py-12 xl:py-15 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6'>
				{contactItems.map((item, index) => {
					const Icon = item.icon
					const href = getHref(item.label, item.value)

					return (
						<div
							key={index}
							className='flex items-center gap-4 p-5 rounded-2xl bg-card-bg border border-border-main'
						>
							<div className='w-12 h-12 rounded-full bg-accent text-white flex items-center justify-center shrink-0'>
								<Icon className='w-5 h-5' />
							</div>
							<div className='min-w-0'>
								<span className='block font-inter text-sm text-text-muted'>
									{item.label}
								</span>
								{href ? (
									<a
										href={href}
										target={href.startsWith('http') ? '_blank' : undefined}
										rel={
											href.startsWith('http')
												? 'noopener noreferrer'
												: undefined
										}
										className='font-semibold text-base text-text-main hover:text-primary transition-colors truncate block'
									>
										{item.value}
									</a>
								) : (
									<span className='font-semibold text-base text-text-main block'>
										{item.value}
									</span>
								)}
							</div>
						</div>
					)
				})}
			</div>

			<div className='pb-12 md:pb-16 grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-12 items-stretch'>
				<div className='bg-card-bg border border-border-main rounded-[30px] p-6 sm:p-10 shadow-sm'>
					<h2 className='text-2xl sm:text-3xl font-bold'>Send us a message</h2>
					<p className='mt-2 font-inter text-sm sm:text-base text-text-muted'>
						Fill out the form below and we will respond within 24 hours.
					</p>

					{submitted ? (
						<div className='mt-8 p-6 rounded-2xl bg-ui-hover border border-border-main flex flex-col items-center text-center gap-3'>
							<CheckCircle2 className='w-10 h-10 text-primary' />
							<h3 className='text-xl font-bold'>Message sent!</h3>
							<p className='font-inter text-sm text-text-muted max-w-md'>
								Thank you for reaching out. One of our support specialists will
								contact you at{' '}
								<span className='font-semibold text-text-main'>
									{formData.email}
								</span>{' '}
								soon.
							</p>
							<button
								type='button'
								onClick={() => {
									setSubmitted(false)
									setErrors({})
									setFormData(prev => ({
										name: prev.name,
										email: prev.email,
										subject: '',
										message: '',
									}))
								}}
								className='mt-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold text-sm transition-colors cursor-pointer'
							>
								Send another message
							</button>
						</div>
					) : (
						<form
							onSubmit={handleSubmit}
							noValidate
							className='mt-6 flex flex-col gap-4'
						>
							<div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
								<FormInput
									label='Full Name'
									name='name'
									autoComplete='name'
									placeholder='John Doe'
									icon={<User size={18} />}
									value={formData.name}
									error={errors.name}
									onChange={e => {
										setFormData(prev => ({ ...prev, name: e.target.value }))
										if (errors.name)
											setErrors(prev => ({ ...prev, name: undefined }))
									}}
								/>

								<FormInput
									label='Email Address'
									name='email'
									type='email'
									autoComplete='email'
									placeholder='john@example.com'
									icon={<MailIcon size={18} />}
									value={formData.email}
									error={errors.email}
									onChange={e => {
										setFormData(prev => ({ ...prev, email: e.target.value }))
										if (errors.email)
											setErrors(prev => ({ ...prev, email: undefined }))
									}}
								/>
							</div>

							<FormSelect
								label='Topic'
								placeholder='Select a topic...'
								options={SUBJECT_OPTIONS}
								value={formData.subject}
								error={errors.subject}
								onChange={value => {
									setFormData(prev => ({ ...prev, subject: value }))
									if (errors.subject)
										setErrors(prev => ({ ...prev, subject: undefined }))
								}}
							/>

							<FormTextarea
								label='Message'
								rows={4}
								placeholder='How can we help you?'
								value={formData.message}
								error={errors.message}
								onChange={e => {
									setFormData(prev => ({ ...prev, message: e.target.value }))
									if (errors.message)
										setErrors(prev => ({ ...prev, message: undefined }))
								}}
							/>

							<button
								type='submit'
								disabled={isSending}
								className='mt-2 w-full sm:w-auto self-start inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold transition-all active:scale-95 cursor-pointer disabled:opacity-50'
							>
								<span>{isSending ? 'Sending...' : 'Send Message'}</span>
								<Send className='w-4 h-4' />
							</button>
						</form>
					)}
				</div>

				<div className='min-h-85 lg:min-h-full rounded-[30px] overflow-hidden border border-border-main bg-card-bg'>
					<iframe
						title='Office Location Map'
						src='https://www.google.com/maps?q=Oranienstraße+88,+10969+Berlin,+Germany&output=embed'
						className='w-full h-full border-0'
						loading='lazy'
						referrerPolicy='no-referrer-when-downgrade'
					/>
				</div>
			</div>

			<HeroSection title='Looking for a car?' hideForm />
		</div>
	)
}
