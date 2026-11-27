import { Check } from 'lucide-react'
import { FieldError } from './FieldError'

interface FormCheckboxProps {
	checked: boolean
	onChange: (checked: boolean) => void
	children: React.ReactNode
	error?: string
	disabled?: boolean
}

export const FormCheckbox = ({
	checked,
	onChange,
	children,
	error,
	disabled = false,
}: FormCheckboxProps) => {
	return (
		<div className='w-full text-left'>
			<label
				className={`inline-flex items-start gap-3 select-none ${
					disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
				}`}
			>
				<button
					type='button'
					role='checkbox'
					aria-checked={checked}
					disabled={disabled}
					onClick={() => !disabled && onChange(!checked)}
					className={`
            mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 outline-none transition-all duration-200 cursor-pointer
            ${
							checked
								? 'bg-primary border-primary text-white'
								: error
									? 'bg-card-bg border-accent focus:ring-4 focus:ring-accent/10'
									: 'bg-card-bg border-border-main hover:border-primary/60 focus:border-primary focus:ring-4 focus:ring-[#64B496]/15'
						}
          `}
				>
					{checked && <Check className='w-3.5 h-3.5 stroke-3' />}
				</button>

				<span className='text-xs sm:text-sm font-medium text-text-muted leading-snug'>
					{children}
				</span>
			</label>

			<FieldError error={error} />
		</div>
	)
}
