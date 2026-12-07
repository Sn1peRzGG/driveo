import { ShieldX } from 'lucide-react'
import Link from 'next/link'

interface AccessDeniedProps {
	homeHref?: string
}

export default function AccessDenied({
	homeHref = '/admin',
}: AccessDeniedProps) {
	return (
		<div className='flex flex-1 items-center justify-center p-6'>
			<div className='w-full max-w-md rounded-2xl border border-border-main bg-card-bg p-8 text-center shadow-xs'>
				<div className='mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10 text-red-500'>
					<ShieldX size={22} />
				</div>
				<h1 className='text-xl font-bold text-text-main tracking-tight'>
					Access denied
				</h1>
				<p className='mt-2 text-sm text-text-muted'>
					Your role does not have permission to view this page.
				</p>
				<Link
					href={homeHref}
					className='mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-hover'
				>
					Go back
				</Link>
			</div>
		</div>
	)
}
