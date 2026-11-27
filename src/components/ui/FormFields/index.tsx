'use client'

import {
	Calendar,
	Check,
	ChevronDown,
	Eye,
	EyeOff,
	HelpCircle,
	Image as ImageIcon,
	Upload,
	X,
} from 'lucide-react'
import Image from 'next/image'
import React, { useEffect, useRef, useState } from 'react'

interface FieldTooltipProps {
	text: string
}

const FieldTooltip = ({ text }: FieldTooltipProps) => {
	const [isOpen, setIsOpen] = useState(false)

	return (
		<div className='relative inline-flex items-center ml-1.5'>
			<button
				type='button'
				onMouseEnter={() => setIsOpen(true)}
				onMouseLeave={() => setIsOpen(false)}
				onClick={() => setIsOpen(prev => !prev)}
				className='inline-flex items-center justify-center text-text-subtle hover:text-primary transition-colors cursor-help outline-none'
			>
				<HelpCircle size={14} />
			</button>
			{isOpen && (
				<div className='absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 max-w-xs rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-md dark:bg-gray-800 pointer-events-none whitespace-nowrap'>
					{text}
				</div>
			)}
		</div>
	)
}

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	label: string
	error?: string
	icon?: React.ReactNode
	tooltipText?: string
}

export const FormInput = ({
	label,
	error,
	icon,
	type,
	tooltipText,
	...props
}: FormInputProps) => {
	const [showPassword, setShowPassword] = useState(false)

	const isPassword = type === 'password'
	const inputType = isPassword ? (showPassword ? 'text' : 'password') : type

	return (
		<div className='w-full space-y-1.5 text-left'>
			<label className='ml-0.5 text-sm font-semibold text-text-muted inline-flex items-center cursor-text'>
				{label}
				{tooltipText && <FieldTooltip text={tooltipText} />}
			</label>

			<div className='group relative'>
				{icon && (
					<div className='absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle transition-colors group-focus-within:text-primary'>
						{icon}
					</div>
				)}

				<input
					{...props}
					type={inputType}
					className={`
            w-full rounded-xl border bg-card-bg py-3 text-text-main outline-none transition-all text-sm font-medium
            ${icon ? 'pl-10 pr-10' : 'px-4'}
            ${
							error
								? 'border-accent focus:ring-4 focus:ring-accent/10'
								: 'border-border-main focus:border-primary focus:ring-4 focus:ring-[#64B496]/15'
						}
          `}
				/>

				{isPassword && (
					<button
						type='button'
						onClick={() => setShowPassword(prev => !prev)}
						className='absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle transition-colors hover:text-primary cursor-pointer'
					>
						{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
					</button>
				)}
			</div>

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
		</div>
	)
}

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
	label: string
	error?: string
	tooltipText?: string
}

export const FormTextarea = ({
	label,
	error,
	tooltipText,
	...props
}: FormTextareaProps) => {
	return (
		<div className='w-full space-y-1.5 text-left'>
			<label className='ml-0.5 text-sm font-semibold text-text-muted inline-flex items-center cursor-text'>
				{label}
				{tooltipText && <FieldTooltip text={tooltipText} />}
			</label>

			<textarea
				{...props}
				className={`
          w-full rounded-xl border bg-card-bg p-4 text-text-main outline-none transition-all text-sm font-medium resize-none
          ${
						error
							? 'border-accent focus:ring-4 focus:ring-accent/10'
							: 'border-border-main focus:border-primary focus:ring-4 focus:ring-[#64B496]/15'
					}
        `}
			/>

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
		</div>
	)
}

interface FormFileFieldProps {
	label: string
	previewUrl: string | null
	error?: string | null
	disabled?: boolean
	tooltipText?: string
	onChange: (file: File) => void
	onError?: (error: string | null) => void
	onRemove?: () => void
}

export const FormFileField = ({
	label,
	previewUrl,
	error,
	disabled,
	tooltipText,
	onChange,
	onError,
	onRemove,
}: FormFileFieldProps) => {
	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return

		if (file.size > 4 * 1024 * 1024) {
			if (onError) onError('File size exceeds 4MB limit')
			return
		}

		if (onError) onError(null)
		onChange(file)
	}

	return (
		<div className='w-full space-y-1.5 text-left'>
			<label className='ml-0.5 text-sm font-semibold text-text-muted inline-flex items-center cursor-text'>
				{label}
				{tooltipText && <FieldTooltip text={tooltipText} />}
			</label>

			<div
				className={`flex items-center gap-4 p-3 bg-card-bg rounded-xl border transition-all ${
					error
						? 'border-accent focus-within:ring-4 focus-within:ring-accent/10'
						: 'border-border-main focus-within:border-primary focus-within:ring-4 focus-within:ring-[#64B496]/15'
				}`}
			>
				<div className='w-14 h-14 rounded-xl bg-main-bg border border-border-main overflow-hidden shrink-0 relative flex items-center justify-center text-text-subtle font-bold text-xs shadow-md dark:shadow-black/40'>
					{previewUrl ? (
						<Image
							src={previewUrl}
							alt='Preview'
							fill
							unoptimized
							className='object-cover'
						/>
					) : (
						<ImageIcon size={20} className='text-text-subtle/70' />
					)}
				</div>

				<div className='flex items-center gap-2.5 flex-1'>
					<label
						className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-card-bg border border-border-strong rounded-xl text-sm font-bold text-text-main shadow-sm transition-all active:scale-95 cursor-pointer select-none
              ${
								disabled
									? 'opacity-50 cursor-not-allowed'
									: 'hover:bg-ui-hover hover:border-primary/40 text-text-main'
							}`}
					>
						<Upload size={16} className='text-primary' />
						<span>{previewUrl ? 'Change Image' : 'Choose Image'}</span>
						<input
							type='file'
							accept='image/jpeg, image/png, image/webp'
							disabled={disabled}
							onChange={handleInputChange}
							className='hidden'
						/>
					</label>

					{previewUrl && onRemove && (
						<button
							type='button'
							disabled={disabled}
							onClick={onRemove}
							className='p-2.5 bg-card-bg border border-border-strong rounded-xl text-accent shadow-sm transition-all active:scale-95 cursor-pointer disabled:opacity-50 hover:bg-accent/10 hover:border-accent/30 hover:text-accent-hover'
							title='Remove image'
						>
							<X size={18} />
						</button>
					)}
				</div>
			</div>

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
		</div>
	)
}

interface SelectOption {
	value: string
	label: string
}

interface FormSelectProps {
	label: string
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
	value,
	options,
	onChange,
	placeholder = 'Select an option...',
	disabled = false,
	required,
	error,
	tooltipText,
}: FormSelectProps) {
	const [isOpen, setIsOpen] = useState(false)
	const dropdownRef = useRef<HTMLDivElement>(null)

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
		document.addEventListener('mousedown', handleClickOutside)
		return () => document.removeEventListener('mousedown', handleClickOutside)
	}, [])

	return (
		<div className='w-full space-y-1.5 text-left' ref={dropdownRef}>
			<label className='ml-0.5 text-sm font-semibold text-text-muted inline-flex items-center cursor-text'>
				{label}
				{tooltipText && <FieldTooltip text={tooltipText} />}
			</label>

			<div className='relative'>
				<button
					type='button'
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
		</div>
	)
}

interface FormBirthDatePickerProps {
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
	value,
	onChange,
	error,
	tooltipText,
	required,
	disabled,
}: FormBirthDatePickerProps) => {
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
			<label className='ml-0.5 text-sm font-semibold text-text-muted inline-flex items-center cursor-text'>
				{label}
				{tooltipText && <FieldTooltip text={tooltipText} />}
			</label>

			<div className='group relative'>
				<div className='absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle transition-colors group-focus-within:text-primary pointer-events-none'>
					<Calendar size={18} />
				</div>

				<input
					type='text'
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
		</div>
	)
}
