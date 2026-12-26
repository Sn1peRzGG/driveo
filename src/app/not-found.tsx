import { Car, Home } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
	title: 'Page not found',
}

const SPOKE_ANGLES = [0, 72, 144, 216, 288]

const NOT_FOUND_STYLES = `
@keyframes nf-wheel-spin { to { transform: rotate(360deg); } }
@keyframes nf-road-move { to { background-position-x: -96px; } }
@keyframes nf-car-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2.5px); } }
@keyframes nf-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.nf-spin { animation: nf-wheel-spin 6s linear infinite; }
.nf-wheel { animation: nf-wheel-spin 0.7s linear infinite; transform-box: fill-box; transform-origin: center; }
.nf-car { animation: nf-car-bob 0.9s ease-in-out infinite; }
.nf-road { background-image: repeating-linear-gradient(90deg, currentColor 0 32px, transparent 32px 64px); background-size: 96px 100%; animation: nf-road-move 1s linear infinite; }
.nf-rise { animation: nf-rise 0.7s ease-out both; }
.nf-rise-2 { animation-delay: 0.12s; }
.nf-rise-3 { animation-delay: 0.24s; }
@media (prefers-reduced-motion: reduce) {
	.nf-spin, .nf-wheel, .nf-car, .nf-road, .nf-rise { animation: none; }
}
`

function Wheel() {
	return (
		<svg
			viewBox='0 0 100 100'
			className='nf-spin mx-[0.03em] h-[0.72em] w-[0.72em] shrink-0'
			aria-hidden
		>
			<circle
				cx='50'
				cy='50'
				r='43'
				fill='none'
				strokeWidth='14'
				className='stroke-text-main'
			/>
			<circle
				cx='50'
				cy='50'
				r='30'
				fill='none'
				strokeWidth='3'
				className='stroke-primary'
			/>
			{SPOKE_ANGLES.map(angle => (
				<line
					key={angle}
					x1='50'
					y1='50'
					x2='50'
					y2='22'
					strokeWidth='4'
					strokeLinecap='round'
					className='stroke-primary'
					transform={`rotate(${angle} 50 50)`}
				/>
			))}
			<circle cx='50' cy='50' r='7' className='fill-primary' />
		</svg>
	)
}

function CarWheel({ cx }: { cx: number }) {
	return (
		<g className='nf-wheel'>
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

function CarIllustration() {
	return (
		<svg viewBox='0 0 300 84' className='h-auto w-full' aria-hidden>
			<defs>
				<linearGradient id='nf-beam' x1='0' y1='0' x2='1' y2='0'>
					<stop offset='0%' stopColor='#fcd34d' stopOpacity='0.45' />
					<stop offset='100%' stopColor='#fcd34d' stopOpacity='0' />
				</linearGradient>
			</defs>
			<ellipse cx='100' cy='79' rx='94' ry='3.5' className='fill-black/20' />
			<path d='M190 47 L298 22 L298 76 L190 54 Z' fill='url(#nf-beam)' />
			<path
				fill='currentColor'
				d='M10 52 C10 44 16 40 26 38 L48 36 L66 18 C69 15 73 14 77 14 L123 14 C128 14 132 16 135 19 L152 36 L176 40 C186 42 192 46 192 54 L192 58 C192 61 190 63 187 63 L13 63 C10 63 10 60 10 58 Z'
			/>
			<path d='M70 34 L82 20 L106 20 L106 34 Z' className='fill-card-bg' />
			<path d='M112 34 L112 20 L125 20 L140 34 Z' className='fill-card-bg' />
			<rect x='183' y='46' width='9' height='6' rx='2' fill='#fcd34d' />
			<rect
				x='9'
				y='46'
				width='5'
				height='6'
				rx='1.5'
				className='fill-red-500'
			/>
			<CarWheel cx={48} />
			<CarWheel cx={152} />
		</svg>
	)
}

export default function NotFound() {
	return (
		<main className='relative isolate flex min-h-[80vh] flex-col items-center justify-center overflow-hidden px-4 py-16 text-center'>
			<style>{NOT_FOUND_STYLES}</style>

			<div className='pointer-events-none absolute -left-32 top-0 -z-10 h-96 w-96 rounded-full bg-primary/10 blur-3xl' />
			<div className='pointer-events-none absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-accent/10 blur-3xl' />

			<span className='nf-rise inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary'>
				Error 404
			</span>

			<h1
				className='nf-rise nf-rise-2 mt-5 flex items-center justify-center text-[7.5rem] font-black leading-none tracking-tighter text-text-main sm:text-[11rem]'
				aria-label='404'
			>
				<span aria-hidden>4</span>
				<Wheel />
				<span aria-hidden>4</span>
			</h1>

			<h2 className='nf-rise nf-rise-2 mt-6 text-2xl font-bold tracking-tight text-text-main sm:text-3xl'>
				Looks like you took a wrong turn
			</h2>
			<p className='nf-rise nf-rise-3 mt-3 max-w-md text-sm text-text-muted sm:text-base'>
				The page you are looking for does not exist or has been moved. Let us
				get you back on the road.
			</p>

			<div className='nf-rise nf-rise-3 relative mt-12 w-full max-w-2xl'>
				<div className='absolute bottom-full right-4 z-0 flex flex-col items-center sm:right-14'>
					<span className='rounded-md border-2 border-black/80 bg-amber-400 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-black shadow-md'>
						Detour
					</span>
					<span className='h-9 w-1 rounded-b bg-text-subtle/60' />
				</div>

				<div className='nf-car relative z-10 mx-auto -mb-2 w-72 text-primary sm:w-96'>
					<CarIllustration />
				</div>

				<div className='relative h-14 overflow-hidden rounded-2xl border border-border-main bg-card-bg/70 backdrop-blur'>
					<div className='nf-road absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 text-text-subtle/60' />
				</div>
			</div>

			<div className='nf-rise nf-rise-3 mt-10 flex flex-col items-center gap-3 sm:flex-row'>
				<Link
					href='/'
					className='inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition-all hover:bg-primary-hover'
				>
					<Home size={16} />
					Back to home
				</Link>
				<Link
					href='/vehicles'
					className='inline-flex h-11 items-center gap-2 rounded-xl border border-border-strong bg-card-bg px-6 text-sm font-semibold text-text-main shadow-sm transition-all hover:bg-ui-hover'
				>
					<Car size={16} />
					Browse vehicles
				</Link>
			</div>
		</main>
	)
}
