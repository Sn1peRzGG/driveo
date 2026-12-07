'use client'

import { ChevronDown, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export interface DropdownOption {
	label: string
	value: string
}

interface DropdownInputProps {
	label: string
	options: (string | DropdownOption)[]
	selected: string
	onSelect: (value: string) => void
	disabled?: boolean
	portal?: boolean
}

interface DropdownPosition {
	top: number
	left: number
	width: number
	maxHeight: number
	placement: 'top' | 'bottom'
}

export default function DropdownInput({
	label,
	options = [],
	selected,
	onSelect,
	disabled = false,
	portal = false,
}: DropdownInputProps) {
	const [isOpen, setIsOpen] = useState(false)
	const [searchQuery, setSearchQuery] = useState('')
	const [position, setPosition] = useState<DropdownPosition | null>(null)

	const dropdownRef = useRef<HTMLDivElement>(null)
	const menuRef = useRef<HTMLDivElement>(null)

	const normalizedOptions: DropdownOption[] = options.map(option =>
		typeof option === 'string' ? { label: option, value: option } : option,
	)

	const filteredOptions = normalizedOptions.filter(item =>
		item.label.toLowerCase().includes(searchQuery.toLowerCase()),
	)

	const selectedOption = normalizedOptions.find(
		item => item.value === selected || item.label === selected,
	)

	const displayValue = selectedOption ? selectedOption.label : selected

	const closeDropdown = () => {
		setIsOpen(false)
		setSearchQuery('')
		setPosition(null)
	}

	// Position the portal dropdown relative to its trigger.
	useEffect(() => {
		if (!isOpen || !portal) return

		const updatePosition = () => {
			const trigger = dropdownRef.current
			if (!trigger) return

			const rect = trigger.getBoundingClientRect()

			const spaceBelow = window.innerHeight - rect.bottom - 8
			const spaceAbove = rect.top - 8

			const placement =
				spaceBelow < 180 && spaceAbove > spaceBelow ? 'top' : 'bottom'

			const availableSpace = placement === 'top' ? spaceAbove : spaceBelow

			const maxHeight = Math.max(100, Math.min(240, availableSpace))

			setPosition({
				top: placement === 'top' ? rect.top - maxHeight - 8 : rect.bottom + 8,
				left: rect.left,
				width: rect.width,
				maxHeight,
				placement,
			})
		}

		updatePosition()

		window.addEventListener('resize', updatePosition)
		window.addEventListener('scroll', updatePosition, true)

		return () => {
			window.removeEventListener('resize', updatePosition)
			window.removeEventListener('scroll', updatePosition, true)
		}
	}, [isOpen, portal])

	// Close when clicking outside the trigger and dropdown.
	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			const target = event.target as Node

			if (
				dropdownRef.current?.contains(target) ||
				menuRef.current?.contains(target)
			) {
				return
			}

			closeDropdown()
		}

		document.addEventListener('mousedown', handleClickOutside)

		return () => document.removeEventListener('mousedown', handleClickOutside)
	}, [])

	// Close on Escape.
	useEffect(() => {
		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === 'Escape') closeDropdown()
		}

		if (isOpen) {
			window.addEventListener('keydown', handleKeyDown)
		}

		return () => window.removeEventListener('keydown', handleKeyDown)
	}, [isOpen])

	const menu = (
		<div
			ref={menuRef}
			className={`bg-card-bg border border-border-main rounded-xl shadow-xl z-50 overflow-hidden flex flex-col transition-all duration-200 origin-top ${
				isOpen
					? 'opacity-100 scale-100 pointer-events-auto'
					: 'opacity-0 scale-95 pointer-events-none'
			}`}
			style={
				portal
					? {
							position: 'fixed',
							top: position?.top ?? 0,
							left: position?.left ?? 0,
							width: position?.width ?? '100%',
							maxHeight: position?.maxHeight ?? 240,
							zIndex: 99999,
							visibility: position ? 'visible' : 'hidden',
						}
					: {
							position: 'absolute',
							top: '3rem',
							left: 0,
							width: '100%',
						}
			}
		>
			<div className='p-2 border-b border-border-main flex items-center gap-2 bg-main-bg shrink-0'>
				<Search className='w-4 h-4 text-text-muted ml-1 shrink-0' />

				<input
					type='text'
					placeholder={`Search ${label.toLowerCase()}...`}
					value={searchQuery}
					onChange={e => setSearchQuery(e.target.value)}
					className='w-full bg-transparent text-text-main text-sm outline-none font-work-sans'
					autoFocus={isOpen}
				/>
			</div>

			<div
				className={
					portal ? 'flex-1 min-h-0 overflow-y-auto' : 'max-h-48 overflow-y-auto'
				}
			>
				{filteredOptions.length > 0 ? (
					filteredOptions.map(option => {
						const isSelected =
							selected === option.value || selected === option.label

						return (
							<div
								key={option.value}
								onClick={() => {
									onSelect(option.value)
									closeDropdown()
								}}
								className={`px-4 py-2.5 text-sm text-text-main hover:bg-ui-hover cursor-pointer font-work-sans transition-colors duration-200 truncate ${
									isSelected ? 'bg-ui-hover font-medium' : ''
								}`}
							>
								{option.label}
							</div>
						)
					})
				) : (
					<div className='px-4 py-3 text-sm text-text-subtle text-center font-work-sans'>
						No results found
					</div>
				)}
			</div>
		</div>
	)

	return (
		<div className='relative w-full' ref={dropdownRef}>
			<div
				onClick={() => {
					if (disabled) return

					if (isOpen) {
						closeDropdown()
					} else {
						setIsOpen(true)
					}
				}}
				className={`bg-main-bg rounded-xl h-10 text-[16px] font-work-sans font-normal text-text-main px-4 py-2 flex items-center justify-between border border-border-main transition-colors duration-200 ${
					disabled
						? 'opacity-60 cursor-not-allowed bg-ui-hover'
						: 'cursor-pointer hover:border-border-strong'
				}`}
			>
				<span
					className={
						displayValue ? 'text-text-main truncate' : 'text-text-subtle'
					}
				>
					{displayValue || label}
				</span>

				<ChevronDown
					className={`w-4 h-4 text-text-muted shrink-0 transition-transform duration-200 ${
						isOpen ? 'rotate-180' : ''
					}`}
				/>
			</div>

			{!disabled &&
				(isOpen && portal
					? position && createPortal(menu, document.body)
					: menu)}
		</div>
	)
}
