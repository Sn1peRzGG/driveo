'use client'

import { Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'

interface AdminSearchInputProps {
	value: string
	onChange: (value: string) => void
	placeholder?: string
	delay?: number
}

export default function AdminSearchInput({
	value,
	onChange,
	placeholder = 'Search...',
	delay = 300,
}: AdminSearchInputProps) {
	const [draft, setDraft] = useState(value)

	useEffect(() => {
		setDraft(value)
	}, [value])

	useEffect(() => {
		if (draft === value) return
		const timer = setTimeout(() => onChange(draft), delay)
		return () => clearTimeout(timer)
	}, [draft, value, delay, onChange])

	return (
		<div className='relative w-full'>
			<Search
				size={16}
				className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none'
			/>
			<input
				type='text'
				value={draft}
				onChange={event => setDraft(event.target.value)}
				placeholder={placeholder}
				className='w-full h-10 rounded-xl border border-border-main bg-main-bg pl-10 pr-9 text-sm text-text-main placeholder:text-text-subtle outline-none transition-colors hover:border-border-strong focus:border-primary'
			/>
			{draft && (
				<button
					type='button'
					onClick={() => {
						setDraft('')
						onChange('')
					}}
					className='absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main cursor-pointer'
					aria-label='Clear search'
				>
					<X size={14} />
				</button>
			)}
		</div>
	)
}
