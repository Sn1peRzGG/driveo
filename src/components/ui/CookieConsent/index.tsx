'use client'

import { useCookieConsent } from '@/src/hooks/useCookieConsent'
import { Cookie } from 'lucide-react'
import Link from 'next/link'

interface CookieConsentProps {
	policyHref?: string
}

export default function CookieConsent({ policyHref }: CookieConsentProps) {
	const { status, isReady, accept, decline } = useCookieConsent()

	if (!isReady || status) return null

	return (
		<div
			role='dialog'
			aria-label='Cookie notice'
			className='fixed inset-x-4 bottom-4 z-90 mx-auto max-w-3xl animate-fade-in rounded-2xl border border-border-main bg-card-bg p-4 shadow-xl sm:p-5'
		>
			<div className='flex flex-col gap-4 sm:flex-row sm:items-center'>
				<div className='flex min-w-0 flex-1 items-start gap-3.5'>
					<div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-main bg-main-bg text-primary'>
						<Cookie size={20} />
					</div>
					<div className='min-w-0'>
						<p className='text-sm font-bold text-text-main'>We use cookies</p>
						<p className='mt-1 text-xs leading-relaxed text-text-muted sm:text-sm'>
							This site only uses strictly necessary cookies, for example to
							keep you signed in and the site secure. We do not use tracking or
							advertising cookies, and necessary cookies stay active either way.
							{policyHref && (
								<>
									{' '}
									<Link
										href={policyHref}
										className='font-semibold text-primary hover:underline'
									>
										Learn more
									</Link>
								</>
							)}
						</p>
					</div>
				</div>

				<div className='flex shrink-0 flex-col-reverse gap-2 sm:flex-row'>
					<button
						type='button'
						onClick={decline}
						className='inline-flex h-10 items-center justify-center rounded-xl border border-border-strong bg-card-bg px-4 text-sm font-semibold text-text-muted transition-all hover:bg-main-bg cursor-pointer'
					>
						Decline
					</button>
					<button
						type='button'
						onClick={accept}
						className='inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-hover cursor-pointer'
					>
						Accept
					</button>
				</div>
			</div>
		</div>
	)
}
