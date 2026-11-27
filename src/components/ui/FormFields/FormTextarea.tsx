import { useId } from 'react'
import { FieldTooltip } from './FieldTooltip'
import { FieldError } from './FieldError'

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
	label: string
	error?: string
	tooltipText?: string
}

export const FormTextarea = ({
	label,
	id,
	error,
	tooltipText,
	...props
}: FormTextareaProps) => {
	const generatedId = useId()
	const inputId = id ?? generatedId

	return (
		<div className='w-full space-y-1.5 text-left'>
			<label
				className='ml-0.5 text-sm font-semibold text-text-muted inline-flex items-center cursor-text'
				htmlFor={inputId}
			>
				{label}
				{tooltipText && <FieldTooltip text={tooltipText} />}
			</label>

			<textarea
				{...props}
				id={inputId}
				className={`
          w-full rounded-xl border bg-card-bg p-4 text-text-main outline-none transition-all text-sm font-medium resize-none
          ${
						error
							? 'border-accent focus:ring-4 focus:ring-accent/10'
							: 'border-border-main focus:border-primary focus:ring-4 focus:ring-[#64B496]/15'
					}
        `}
			/>

			<FieldError error={error} />
		</div>
	)
}
