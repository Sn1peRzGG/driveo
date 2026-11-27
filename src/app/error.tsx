'use client'

import { useRouter } from 'next/navigation'
import { startTransition, useEffect } from 'react'

export default function Error({
	error,
	reset,
}: {
	error: Error & { digest?: string }
	reset: () => void
}) {
	const router = useRouter()

	useEffect(() => {
		console.error('Application Error Boundary caught:', error)
	}, [error])

	const handleReset = () => {
		startTransition(() => {
			router.refresh()
			reset()
		})
	}

	return (
		<div className='flex flex-col items-center justify-center min-h-[50vh] gap-4 px-4 text-center mt-8'>
			<h2 className='text-2xl font-bold text-text-main'>
				Something went wrong!
			</h2>
			<p className='text-text-muted max-w-md'>
				{error.message || 'An unexpected error occurred. Please try again.'}
			</p>
			{error.digest && (
				<p className='text-xs text-text-subtle'>Error ID: {error.digest}</p>
			)}
			<div className='flex gap-4 mt-2'>
				<button
					onClick={handleReset}
					className='px-4 py-2 bg-primary hover:bg-primary-hover text-card-bg dark:text-text-main rounded-md shadow transition-colors cursor-pointer'
				>
					Try again
				</button>
				<button
					onClick={() => router.push('/')}
					className='px-4 py-2 bg-ui-hover hover:bg-ui-active text-text-main border border-border-main rounded-md shadow transition-colors cursor-pointer'
				>
					Go Home
				</button>
			</div>
		</div>
	)
}
