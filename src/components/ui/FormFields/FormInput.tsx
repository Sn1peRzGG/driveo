'use client'

import { Eye, EyeOff } from 'lucide-react'
import React, { useId, useState } from 'react'
import { FieldTooltip } from './FieldTooltip'
import { FieldError } from './FieldError'

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	label: string
	error?: string
	icon?: React.ReactNode
	tooltipText?: string
}

export const FormInput = ({
	label,
	id,
	error,
	icon,
	type,
	tooltipText,
	...props
}: FormInputProps) => {
	const generatedId = useId()
	const inputId = id ?? generatedId

	const [showPassword, setShowPassword] = useState(false)

	const isPassword = type === 'password'
	const inputType = isPassword ? (showPassword ? 'text' : 'password') : type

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
				{icon && (
					<div className='absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle transition-colors group-focus-within:text-primary'>
						{icon}
					</div>
				)}

				<input
					{...props}
					type={inputType}
					id={inputId}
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

			<FieldError error={error} />
		</div>
	)
}
