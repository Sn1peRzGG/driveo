'use client'

import { ChevronDown } from 'lucide-react'
import React, { useState } from 'react'

interface AccordionItemProps {
	title: string
	children: React.ReactNode
	defaultOpen?: boolean
	className?: string
}

export default function AccordionItem({
	title,
	children,
	defaultOpen = false,
	className = '',
}: AccordionItemProps) {
	const [isOpen, setIsOpen] = useState(defaultOpen)

	return (
		<div
			className={`w-full rounded-xl bg-card-bg border border-border-strong/50 transition-colors duration-200 hover:border-border-strong ${className}`}
		>
			<button
				type='button'
				onClick={() => setIsOpen(prev => !prev)}
				aria-expanded={isOpen}
				className='w-full flex items-center justify-between gap-4 px-5 py-4.5 text-left cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl'
			>
				<span className='font-work-sans text-base font-semibold text-text-main leading-snug'>
					{title}
				</span>

				<ChevronDown
					strokeWidth={2.25}
					className={`w-4 h-4 shrink-0 text-text-main transition-transform duration-200 ${
						isOpen ? 'rotate-180' : 'rotate-0'
					}`}
				/>
			</button>

			<div
				className={`grid transition-all duration-200 ease-out ${
					isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
				}`}
			>
				<div className='overflow-hidden'>
					<div className='px-5 pb-5 pt-0.5 font-inter text-sm text-text-muted leading-relaxed'>
						{children}
					</div>
				</div>
			</div>
		</div>
	)
}
