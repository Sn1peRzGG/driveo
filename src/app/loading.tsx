interface LoadingProps {
	label?: string
	className?: string
}

const SPOKE_ANGLES = [0, 72, 144, 216, 288]
const DOT_DELAYS = ['0ms', '150ms', '300ms']

export default function Loading({
	label = 'Loading',
	className = '',
}: LoadingProps) {
	return (
		<div
			role='status'
			aria-live='polite'
			className={`flex w-full flex-col items-center justify-center gap-5 ${className || 'h-[50vh]'}`}
		>
			<div className='relative flex size-20 items-center justify-center'>
				<span className='absolute inset-0 animate-ping rounded-full bg-primary/10 [animation-duration:1.8s] motion-reduce:animate-none' />
				<span className='absolute inset-1 rounded-full border border-primary/20' />
				<svg
					viewBox='0 0 100 100'
					className='size-14 animate-spin [animation-duration:1.1s] motion-reduce:animate-none'
					aria-hidden
				>
					<circle
						cx='50'
						cy='50'
						r='43'
						fill='none'
						strokeWidth='12'
						className='stroke-text-main'
					/>
					<circle
						cx='50'
						cy='50'
						r='29'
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
							y2='23'
							strokeWidth='4'
							strokeLinecap='round'
							className='stroke-primary'
							transform={`rotate(${angle} 50 50)`}
						/>
					))}
					<circle cx='50' cy='50' r='7' className='fill-primary' />
				</svg>
			</div>

			<div className='flex items-end gap-1 text-sm font-semibold tracking-wide text-text-muted'>
				<span>{label}</span>
				<span className='flex items-end gap-0.5 pb-1' aria-hidden>
					{DOT_DELAYS.map(delay => (
						<span
							key={delay}
							className='size-1 animate-bounce rounded-full bg-primary motion-reduce:animate-none'
							style={{ animationDelay: delay }}
						/>
					))}
				</span>
			</div>

			<span className='sr-only'>{label}...</span>
		</div>
	)
}
