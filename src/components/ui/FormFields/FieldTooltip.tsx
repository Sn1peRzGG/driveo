'use client'

import { HelpCircle } from 'lucide-react'
import { useState } from 'react'

interface FieldTooltipProps {
	text: string
}

export const FieldTooltip = ({ text }: FieldTooltipProps) => {
	const [isOpen, setIsOpen] = useState(false)

	return (
		<div className='relative inline-flex items-center ml-1.5'>
			<button
				type='button'
				aria-label='Help tooltip'
				onMouseEnter={() => setIsOpen(true)}
				onMouseLeave={() => setIsOpen(false)}
				onFocus={() => setIsOpen(true)}
				onBlur={() => setIsOpen(false)}
				onClick={() => setIsOpen(prev => !prev)}
				className='inline-flex items-center justify-center text-text-subtle hover:text-primary transition-colors cursor-help outline-none'
			>
				<HelpCircle size={14} />
			</button>
			{isOpen && (
				<div className='absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 w-64 rounded-xl bg-gray-900 p-3 text-xs font-medium text-white shadow-xl dark:bg-gray-800 pointer-events-none whitespace-normal text-center leading-relaxed'>
					{text}
				</div>
			)}
		</div>
	)
}
