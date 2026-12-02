export default function VehicleCardSkeleton() {
	return (
		<div className='relative bg-card-bg backdrop-blur-xl border border-border-main rounded-2xl p-4 flex flex-col justify-between shadow-lg font-work-sans'>
			<div>
				<div className='w-full h-44 sm:h-48 rounded-xl bg-ui-hover animate-pulse mb-4' />

				<div className='flex items-start justify-between gap-3'>
					<div className='min-w-0 flex-1 space-y-2'>
						<div className='h-5 bg-ui-hover rounded-md w-3/4 animate-pulse' />
						<div className='h-4 bg-ui-hover rounded-md w-1/2 animate-pulse' />
					</div>

					<div className='flex flex-col items-end shrink-0 space-y-1'>
						<div className='h-6 bg-ui-hover rounded-md w-16 animate-pulse' />
						<div className='h-3 bg-ui-hover rounded-md w-10 animate-pulse' />
					</div>
				</div>

				<div className='mt-5 grid grid-cols-4 gap-1.5 p-2 rounded-xl bg-ui-hover border border-border-main'>
					{[1, 2, 3, 4].map(i => (
						<div
							key={i}
							className='h-10 bg-card-bg rounded-lg border border-border-main animate-pulse'
						/>
					))}
				</div>
			</div>

			<div className='mt-5 flex items-center gap-2'>
				<div className='flex-1 h-11 bg-ui-hover rounded-xl animate-pulse' />
				<div className='w-11 h-11 shrink-0 bg-ui-hover rounded-xl animate-pulse' />
			</div>
		</div>
	)
}
