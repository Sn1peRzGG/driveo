import { Calendar } from 'lucide-react'
import { useId } from 'react'
import { FieldTooltip } from './FieldTooltip'

interface FormBirthDatePickerProps extends Omit<
	React.InputHTMLAttributes<HTMLInputElement>,
	'onChange' | 'value'
> {
	label: string
	value: string
	onChange: (value: string) => void
	error?: string
	tooltipText?: string
	required?: boolean
	disabled?: boolean
}

export const FormBirthDatePicker = ({
	label,
	id,
	value,
	onChange,
	error,
	tooltipText,
	required,
	disabled,
}: FormBirthDatePickerProps) => {
	const generatedId = useId()
	const inputId = id ?? generatedId

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		let input = e.target.value.replace(/\D/g, '')

		if (input.length > 8) {
			input = input.slice(0, 8)
		}

		let formatted = ''
		if (input.length > 0) {
			formatted = input.slice(0, 2)
			if (input.length >= 3) {
				formatted += '.' + input.slice(2, 4)
			}
			if (input.length >= 5) {
				formatted += '.' + input.slice(4, 8)
			}
		}

		onChange(formatted)
	}

	const displayValue = (() => {
		if (!value) return ''
		if (/^\d{2}\.\d{2}\.\d{4}$/.test(value)) return value

		const cleanDate = value.split('T')[0]
		const parts = cleanDate.split('-')
		if (parts.length === 3) {
			const [yyyy, mm, dd] = parts
			if (yyyy && mm && dd) return `${dd}.${mm}.${yyyy}`
		}
		return value
	})()

	return (
		<div className='w-full space-y-1.5 text-left'>
			<label
				className='ml-0.5 text-sm font-semibold text-text-muted inline-flex items-center cursor-text'
				htmlFor={inputId}
			>
				{label}
				{tooltipText && <FieldTooltip text={tooltipText} />}
			</label>

			<div className='group relative'>
				<div className='absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle transition-colors group-focus-within:text-primary pointer-events-none'>
					<Calendar size={18} />
				</div>

				<input
					type='text'
					id={inputId}
					inputMode='numeric'
					placeholder='DD.MM.YYYY'
					value={displayValue}
					onChange={handleInputChange}
					required={required}
					disabled={disabled}
					maxLength={10}
					className={`
            w-full rounded-xl border bg-card-bg py-3 pl-10 pr-4 text-text-main outline-none transition-all text-sm font-medium tracking-wide disabled:opacity-50
            ${
							error
								? 'border-accent focus:ring-4 focus:ring-accent/10'
								: 'border-border-main focus:border-primary focus:ring-4 focus:ring-[#64B496]/15'
						}
          `}
				/>
			</div>
		</div>
	)
}
