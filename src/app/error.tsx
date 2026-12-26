'use client'

import { Home, RotateCcw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { startTransition, useEffect } from 'react'

const SPOKE_ANGLES = [0, 72, 144, 216, 288]

const ERROR_STYLES = `
@keyframes ef-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0.12; } }
@keyframes ef-steam { from { opacity: 0.55; transform: translate(0, 0) scale(0.6); } to { opacity: 0; transform: translate(8px, -36px) scale(1.7); } }
@keyframes ef-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.ef-blink { animation: ef-blink 0.9s steps(1, end) infinite; }
.ef-steam { transform-box: fill-box; transform-origin: center; animation: ef-steam 2.6s ease-out infinite; }
.ef-rise { animation: ef-rise 0.7s ease-out both; }
.ef-rise-2 { animation-delay: 0.12s; }
.ef-rise-3 { animation-delay: 0.24s; }
@media (prefers-reduced-motion: reduce) {
	.ef-blink, .ef-steam, .ef-rise { animation: none; }
}
`

function StaticWheel({ cx }: { cx: number }) {
	return (
		<g>
			<circle cx={cx} cy='63' r='14' className='fill-text-main' />
			<circle cx={cx} cy='63' r='8' className='fill-card-bg' />
			{SPOKE_ANGLES.map(angle => (
				<line
					key={angle}
					x1={cx}
					y1='63'
					x2={cx}
					y2='56'
					strokeWidth='2'
					strokeLinecap='round'
					className='stroke-text-muted'
					transform={`rotate(${angle} ${cx} 63)`}
				/>
			))}
			<circle cx={cx} cy='63' r='2.5' className='fill-text-muted' />
		</g>
	)
}

function BrokenCar() {
	return (
		<svg viewBox='0 0 220 84' className='h-auto w-full' aria-hidden>
			<ellipse cx='100' cy='79' rx='94' ry='3.5' className='fill-black/20' />
			<path
				fill='currentColor'
				d='M10 52 C10 44 16 40 26 38 L48 36 L66 18 C69 15 73 14 77 14 L123 14 C128 14 132 16 135 19 L152 36 L176 40 C186 42 192 46 192 54 L192 58 C192 61 190 63 187 63 L13 63 C10 63 10 60 10 58 Z'
			/>
			<path d='M70 34 L82 20 L106 20 L106 34 Z' className='fill-card-bg' />
			<path d='M112 34 L112 20 L125 20 L140 34 Z' className='fill-card-bg' />

			<circle
				cx='188'
				cy='49'
				r='11'
				fill='#f59e0b'
				opacity='0.3'
				className='ef-blink'
			/>
			<rect
				x='183'
				y='46'
				width='9'
				height='6'
				rx='2'
				fill='#f59e0b'
				className='ef-blink'
			/>
			<circle
				cx='12'
				cy='49'
				r='11'
				fill='#f59e0b'
				opacity='0.3'
				className='ef-blink'
			/>
			<rect
				x='9'
				y='46'
				width='5'
				height='6'
				rx='1.5'
				fill='#f59e0b'
				className='ef-blink'
			/>

			<g className='fill-text-muted'>
				<circle className='ef-steam' cx='156' cy='30' r='7' />
				<circle
					className='ef-steam'
					style={{ animationDelay: '0.8s' }}
					cx='166'
					cy='28'
					r='6'
				/>
				<circle
					className='ef-steam'
					style={{ animationDelay: '1.6s' }}
					cx='150'
					cy='28'
					r='5'
				/>
			</g>

			<StaticWheel cx={48} />
			<StaticWheel cx={152} />
		</svg>
	)
}

function WarningTriangle() {
	return (
		<svg viewBox='0 0 40 36' className='h-10 w-11' aria-hidden>
			<path
				d='M20 4 L36 32 H4 Z'
				strokeWidth='5'
				strokeLinejoin='round'
				stroke='#ef4444'
				className='fill-card-bg'
			/>
			<path
				d='M20 14 V22'
				strokeWidth='3'
				strokeLinecap='round'
				className='stroke-text-main'
			/>
			<circle cx='20' cy='27' r='1.6' className='fill-text-main' />
		</svg>
	)
}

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
		<main className='relative isolate flex min-h-[80vh] flex-col items-center justify-center overflow-hidden px-4 py-16 text-center'>
			<style>{ERROR_STYLES}</style>

			<div className='pointer-events-none absolute -left-32 top-0 -z-10 h-96 w-96 rounded-full bg-red-500/10 blur-3xl' />
			<div className='pointer-events-none absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl' />

			<span className='ef-rise inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-red-500'>
				Something went wrong
			</span>

			<h1 className='ef-rise ef-rise-2 mt-5 max-w-2xl text-4xl font-black tracking-tight text-text-main sm:text-6xl'>
				We hit a bump in the road
			</h1>
			<p className='ef-rise ef-rise-3 mt-4 max-w-md text-sm text-text-muted sm:text-base'>
				An unexpected error stopped this page. You can try again or head back
				home.
			</p>

			<div className='ef-rise ef-rise-3 relative mt-12 w-full max-w-xl'>
				<div className='absolute bottom-full left-4 z-0 sm:left-12'>
					<WarningTriangle />
				</div>

				<div className='relative z-10 mx-auto -mb-2 w-64 rotate-[-1.5deg] text-primary sm:w-80'>
					<BrokenCar />
				</div>

				<div className='relative h-12 overflow-hidden rounded-2xl border border-border-main bg-card-bg/70 backdrop-blur'>
					<div className='absolute inset-x-0 top-1/2 h-0 -translate-y-1/2 border-t-2 border-dashed border-text-subtle/50' />
				</div>
			</div>

			{(error.message || error.digest) && (
				<div className='ef-rise ef-rise-3 mt-8 w-full max-w-lg rounded-xl border border-border-main bg-card-bg/70 px-4 py-3 text-left backdrop-blur'>
					{error.message && (
						<p className='wrap-break-words font-mono text-xs text-text-muted'>
							{error.message}
						</p>
					)}
					{error.digest && (
						<p className='mt-1.5 font-mono text-[11px] text-text-subtle'>
							Error ID: {error.digest}
						</p>
					)}
				</div>
			)}

			<div className='ef-rise ef-rise-3 mt-8 flex flex-col items-center gap-3 sm:flex-row'>
				<button
					type='button'
					onClick={handleReset}
					className='inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition-all hover:bg-primary-hover cursor-pointer'
				>
					<RotateCcw size={16} />
					Try again
				</button>
				<button
					type='button'
					onClick={() => router.push('/')}
					className='inline-flex h-11 items-center gap-2 rounded-xl border border-border-strong bg-card-bg px-6 text-sm font-semibold text-text-main shadow-sm transition-all hover:bg-ui-hover cursor-pointer'
				>
					<Home size={16} />
					Go home
				</button>
			</div>
		</main>
	)
}
