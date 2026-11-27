interface FieldErrorProps {
	error?: string | null
}

export const FieldError = ({ error }: FieldErrorProps) => {
	return (
		<div
			className={`grid transition-all duration-300 ease-out ${
				error ? 'grid-rows-[1fr] mt-1' : 'grid-rows-[0fr] mt-0'
			}`}
		>
			<div className='overflow-hidden'>
				<p
					className={`ml-1 text-xs font-semibold text-accent transition-all duration-300 ${
						error
							? 'opacity-100 translate-y-0 scale-100'
							: 'opacity-0 -translate-y-1 scale-95'
					}`}
				>
					{error}
				</p>
			</div>
		</div>
	)
}
