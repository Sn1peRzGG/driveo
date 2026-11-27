import { PRIVACY_SECTIONS } from '@/constants/privacyItems'
import { Mail } from 'lucide-react'
import Link from 'next/link'

export default function PrivacyPage() {
	return (
		<div className='container-responsive py-10 md:py-16'>
			<div className='max-w-4xl mx-auto'>
				<div className='text-center pb-8 md:pb-12 border-b border-border-main'>
					<span className='inline-block px-3.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-3'>
						Data Protection
					</span>
					<h1 className='text-3xl sm:text-4xl xl:text-5xl font-bold text-text-main'>
						Privacy Policy
					</h1>
					<p className='mt-3 font-inter text-sm sm:text-base text-text-muted max-w-2xl mx-auto'>
						How Driveo collects, uses, and protects your personal information in
						accordance with the EU General Data Protection Regulation (GDPR).
					</p>
					<p className='mt-2 text-xs text-text-subtle'>
						Last updated: November 2026 &bull; Data Controller: Driveo Mobility
						GmbH (Berlin)
					</p>
				</div>

				<div className='mt-8 md:mt-12 space-y-6'>
					{PRIVACY_SECTIONS.map(section => {
						const Icon = section.icon
						return (
							<section
								key={section.id}
								id={section.id}
								className='p-6 sm:p-8 rounded-3xl bg-card-bg border border-border-main shadow-sm'
							>
								<div className='flex items-center gap-3.5 mb-4'>
									<div className='w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0'>
										<Icon className='w-5 h-5' />
									</div>
									<h2 className='text-lg sm:text-xl font-bold text-text-main'>
										{section.title}
									</h2>
								</div>

								<ul className='space-y-3 font-inter text-sm sm:text-base text-text-muted leading-relaxed list-disc pl-5'>
									{section.items.map((item, idx) => (
										<li key={idx}>{item}</li>
									))}
								</ul>
							</section>
						)
					})}
				</div>

				<div className='mt-10 p-6 sm:p-8 rounded-3xl bg-card-bg border border-border-main flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'>
					<div className='flex items-start gap-3'>
						<Mail className='w-5 h-5 text-accent shrink-0 mt-0.5' />
						<div className='text-sm text-text-muted'>
							<p className='font-semibold text-text-main'>
								Questions about your personal data?
							</p>
							<p>
								Email our Data Protection Officer at{' '}
								<a
									href='mailto:info@driveo.com'
									className='text-primary hover:underline font-medium'
								>
									info@driveo.com
								</a>
							</p>
						</div>
					</div>

					<div className='flex items-center gap-3'>
						<Link
							href='/terms'
							className='px-4 py-2.5 rounded-xl border border-border-main hover:bg-ui-hover text-sm font-semibold text-text-main transition-colors'
						>
							Terms &amp; Conditions
						</Link>
						<Link
							href='/contact'
							className='px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors'
						>
							Contact Us
						</Link>
					</div>
				</div>
			</div>
		</div>
	)
}
