'use client'

import { FormInput } from '@/src/components/ui/formFields'
import api from '@/src/lib/api'
import { getApiError } from '@/src/lib/errorHandler'
import { getFieldErrors } from '@/src/utils/getFieldErrors'
import {
	ArrowRight,
	CheckCircle2,
	KeyRound,
	Loader2,
	Lock,
	Mail,
	ShieldAlert,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import toast from 'react-hot-toast'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/

export default function ForgotPasswordPage() {
	const router = useRouter()
	const [step, setStep] = useState<'email' | 'code' | 'success'>('email')

	const [email, setEmail] = useState('')
	const [code, setCode] = useState('')
	const [simulatedCode, setSimulatedCode] = useState('')
	const [newPassword, setNewPassword] = useState('')
	const [confirmPassword, setConfirmPassword] = useState('')

	const [errors, setErrors] = useState({
		email: '',
		code: '',
		newPassword: '',
		confirmPassword: '',
	})

	const [loading, setLoading] = useState(false)

	const handleSendCode = async (e: React.SubmitEvent) => {
		e.preventDefault()

		if (!email || !EMAIL_REGEX.test(email)) {
			setErrors(prev => ({
				...prev,
				email: 'Please enter a valid email address',
			}))
			return
		}

		setErrors(prev => ({ ...prev, email: '' }))
		setLoading(true)
		const loadingToast = toast.loading('Generating reset code...')

		try {
			const { data } = await api.post('/auth/forgot-password', { email })
			const payload = data.data ?? data
			setSimulatedCode(payload.code)
			toast.success('Reset code generated!', { id: loadingToast })
			setStep('code')
		} catch (error) {
			const fieldErrors = getFieldErrors(error)
			setErrors(prev => ({ ...prev, ...fieldErrors }))
			toast.error(getApiError(error), { id: loadingToast })
		} finally {
			setLoading(false)
		}
	}

	const handleResetPassword = async (e: React.SubmitEvent) => {
		e.preventDefault()

		let isValid = true
		const newErrors = {
			email: '',
			code: '',
			newPassword: '',
			confirmPassword: '',
		}

		if (!code || code.length !== 6) {
			newErrors.code = 'Please enter the 6-digit code'
			isValid = false
		}

		if (!newPassword || !PASSWORD_REGEX.test(newPassword)) {
			newErrors.newPassword =
				'Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter and 1 number'
			isValid = false
		}

		if (newPassword !== confirmPassword) {
			newErrors.confirmPassword = 'Passwords do not match'
			isValid = false
		}

		if (!isValid) {
			setErrors(prev => ({ ...prev, ...newErrors }))
			return
		}

		setLoading(true)
		const loadingToast = toast.loading('Updating password...')

		try {
			await api.post('/auth/reset-password', {
				email,
				code,
				newPassword,
			})
			toast.success('Password successfully updated!', { id: loadingToast })
			setStep('success')
		} catch (error) {
			const fieldErrors = getFieldErrors(error)
			setErrors(prev => ({ ...prev, ...fieldErrors }))
			toast.error(getApiError(error), { id: loadingToast })
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className='container-responsive flex flex-1 items-center justify-center font-work-sans py-12'>
			<div className='w-full max-w-md'>
				<div className='mb-8 text-center'>
					<div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-card-bg backdrop-blur-xl border border-border-main text-primary shadow-xl shadow-black/10'>
						<KeyRound size={28} />
					</div>

					<h1 className='text-3xl font-extrabold tracking-tight text-text-main'>
						{step === 'success'
							? 'Password Reset!'
							: step === 'code'
								? 'Enter Reset Code'
								: 'Forgot Password'}
					</h1>

					<p className='mt-2 text-text-muted text-sm'>
						{step === 'success'
							? 'Your password has been securely updated.'
							: step === 'code'
								? `Enter the verification code generated for ${email}`
								: "Enter your account email and we'll generate a reset code."}
					</p>
				</div>

				{step === 'email' && (
					<form
						onSubmit={handleSendCode}
						className='space-y-6 rounded-2xl border border-border-main bg-card-bg backdrop-blur-xl p-8 shadow-xl hover:border-primary/30 transition-all duration-300'
					>
						<FormInput
							label='Email Address'
							type='email'
							placeholder='john.doe@example.com'
							value={email}
							error={errors.email}
							icon={<Mail size={18} />}
							onChange={e => {
								setEmail(e.target.value)
								if (errors.email) setErrors(prev => ({ ...prev, email: '' }))
							}}
							tooltipText='Enter the email address associated with your account.'
							required
						/>

						<button
							type='submit'
							disabled={loading}
							className='group relative flex w-full cursor-pointer items-center justify-center rounded-xl bg-primary py-3.5 text-sm font-bold text-card-bg transition-all hover:bg-primary-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 shadow-md shadow-primary/25'
						>
							{loading ? (
								<span className='flex items-center gap-2'>
									<Loader2 className='h-4 w-4 animate-spin' />
									Processing...
								</span>
							) : (
								<>
									Send Reset Code
									<ArrowRight className='ml-2 h-4 w-4 transition-transform group-hover:translate-x-1' />
								</>
							)}
						</button>

						<div className='text-center mt-4'>
							<Link
								href='/login'
								className='text-sm font-semibold text-primary hover:underline'
							>
								Back to Sign In
							</Link>
						</div>
					</form>
				)}

				{step === 'code' && (
					<form
						onSubmit={handleResetPassword}
						className='space-y-6 rounded-2xl border border-border-main bg-card-bg backdrop-blur-xl p-8 shadow-xl hover:border-primary/30 transition-all duration-300'
					>
						<div className='flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/10 p-4 text-xs text-text-main'>
							<ShieldAlert size={20} className='shrink-0 text-primary mt-0.5' />
							<div>
								<span className='font-semibold'>Simulated Delivery:</span> Your
								verification code is{' '}
								<span className='font-mono font-bold text-primary text-sm'>
									{simulatedCode}
								</span>
							</div>
						</div>

						<FormInput
							label='Verification Code'
							type='text'
							placeholder='123456'
							value={code}
							error={errors.code}
							icon={<KeyRound size={18} />}
							onChange={e => {
								setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
								if (errors.code) setErrors(prev => ({ ...prev, code: '' }))
							}}
							required
						/>

						<FormInput
							label='New Password'
							type='password'
							placeholder='••••••••'
							value={newPassword}
							error={errors.newPassword}
							icon={<Lock size={18} />}
							onChange={e => {
								setNewPassword(e.target.value)
								if (errors.newPassword)
									setErrors(prev => ({ ...prev, newPassword: '' }))
							}}
							tooltipText='Must be at least 8 characters with uppercase, lowercase, and numeric characters.'
							required
						/>

						<FormInput
							label='Confirm New Password'
							type='password'
							placeholder='••••••••'
							value={confirmPassword}
							error={errors.confirmPassword}
							icon={<Lock size={18} />}
							onChange={e => {
								setConfirmPassword(e.target.value)
								if (errors.confirmPassword)
									setErrors(prev => ({ ...prev, confirmPassword: '' }))
							}}
							required
						/>

						<button
							type='submit'
							disabled={loading}
							className='group relative flex w-full cursor-pointer items-center justify-center rounded-xl bg-primary py-3.5 text-sm font-bold text-card-bg transition-all hover:bg-primary-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 shadow-md shadow-primary/25'
						>
							{loading ? (
								<span className='flex items-center gap-2'>
									<Loader2 className='h-4 w-4 animate-spin' />
									Updating...
								</span>
							) : (
								<>
									Reset Password
									<ArrowRight className='ml-2 h-4 w-4 transition-transform group-hover:translate-x-1' />
								</>
							)}
						</button>
					</form>
				)}

				{step === 'success' && (
					<div className='space-y-6 rounded-2xl border border-border-main bg-card-bg backdrop-blur-xl p-8 text-center shadow-xl'>
						<div className='mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-500/15 text-green-500'>
							<CheckCircle2 size={32} />
						</div>
						<p className='text-sm text-text-muted'>
							Your password has been successfully reset. You can now log into
							your account using your new credentials.
						</p>
						<button
							type='button'
							onClick={() => router.push('/login')}
							className='w-full cursor-pointer rounded-xl bg-primary py-3.5 text-sm font-bold text-card-bg transition-all hover:bg-primary-hover shadow-md shadow-primary/25'
						>
							Proceed to Sign In
						</button>
					</div>
				)}
			</div>
		</div>
	)
}
