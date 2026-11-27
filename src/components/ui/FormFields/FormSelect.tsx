import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { FieldError } from './FieldError'
import { FieldTooltip } from './FieldTooltip'

interface SelectOption {
	value: string
	label: string
}

interface FormSelectProps {
	label: string
	id?: string
	value: string
	options: SelectOption[]
	onChange: (value: string) => void
	placeholder?: string
	disabled?: boolean
	required?: boolean
	error?: string
	tooltipText?: string
}

export function FormSelect({
	label,
	id,
	value,
	options,
	onChange,
	placeholder = 'Select an option...',
	disabled = false,
	required,
	error,
	tooltipText,
}: FormSelectProps) {
	const generatedId = useId()
	const inputId = id ?? generatedId

	const [isOpen, setIsOpen] = useState(false)
	const dropdownRef = useRef<HTMLDivElement>(null)
	const triggerRef = useRef<HTMLButtonElement>(null)

	const selectedOption = options.find(opt => opt.value === value)

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				dropdownRef.current &&
				!dropdownRef.current.contains(event.target as Node)
			) {
				setIsOpen(false)
			}
		}

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape' && isOpen) {
				event.stopPropagation()
				setIsOpen(false)
				triggerRef.current?.focus()
			}
		}

		document.addEventListener('mousedown', handleClickOutside)
		document.addEventListener('keydown', handleKeyDown)
		return () => {
			document.removeEventListener('mousedown', handleClickOutside)
			document.removeEventListener('keydown', handleKeyDown)
		}
	}, [isOpen])

	return (
		<div className='w-full space-y-1.5 text-left' ref={dropdownRef}>
			<label
				className='ml-0.5 text-sm font-semibold text-text-muted inline-flex items-center cursor-text'
				htmlFor={inputId}
			>
				{label}
				{tooltipText && <FieldTooltip text={tooltipText} />}
			</label>

			<div className='relative'>
				<button
					type='button'
					id={inputId}
					disabled={disabled}
					onClick={() => !disabled && setIsOpen(prev => !prev)}
					className={`
            w-full h-11.5 px-4 flex items-center justify-between rounded-xl border bg-card-bg 
            text-sm font-medium text-text-main outline-none transition-all duration-200
            disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer group
            ${
							error
								? 'border-accent focus:ring-4 focus:ring-accent/10'
								: 'border-border-main focus:border-primary focus:ring-4 focus:ring-[#64B496]/15'
						}
          `}
				>
					<span
						className={`text-sm font-medium truncate ${selectedOption ? 'text-text-main' : 'text-text-main/50'}`}
					>
						{selectedOption ? selectedOption.label : placeholder}
					</span>
					<ChevronDown
						className={`w-4 h-4 text-text-subtle transition-transform duration-200 shrink-0 ${
							isOpen ? 'rotate-180' : 'rotate-0'
						}`}
					/>
				</button>

				{isOpen && (
					<div className='absolute left-0 right-0 top-full mt-1.5 z-50 bg-card-bg border border-border-main rounded-xl shadow-lg overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150'>
						<div className='p-1.5 space-y-0.5 max-h-60 overflow-y-auto'>
							{options.map(option => {
								const isSelected = option.value === value
								return (
									<button
										key={option.value}
										type='button'
										onClick={() => {
											onChange(option.value)
											setIsOpen(false)
											triggerRef.current?.focus()
										}}
										className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg text-left outline-none cursor-pointer transition-colors ${
											isSelected
												? 'bg-primary text-text-main'
												: 'text-text-muted hover:bg-main-bg focus:bg-main-bg'
										}`}
									>
										<span>{option.label}</span>
										{isSelected && <Check className='w-4 h-4' />}
									</button>
								)
							})}
						</div>
					</div>
				)}
			</div>

			<FieldError error={error} />
		</div>
	)
}
