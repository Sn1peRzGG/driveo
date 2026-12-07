'use client'

interface FilterTab<T extends string> {
	value: T
	label: string
	count?: number
}

interface FilterTabsProps<T extends string> {
	tabs: FilterTab<T>[]
	active: T
	onChange: (value: T) => void
	activeClassName?: Record<T, string>
}

const DEFAULT_ACTIVE = 'bg-primary border-primary text-white shadow-sm'

export default function FilterTabs<T extends string>({
	tabs,
	active,
	onChange,
	activeClassName,
}: FilterTabsProps<T>) {
	return (
		<div className='flex flex-wrap gap-2'>
			{tabs.map(tab => {
				const isActive = tab.value === active
				return (
					<button
						key={tab.value}
						type='button'
						onClick={() => onChange(tab.value)}
						className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
							isActive
								? activeClassName?.[tab.value] || DEFAULT_ACTIVE
								: 'bg-card-bg border-border-main text-text-muted hover:bg-ui-hover hover:text-text-main'
						}`}
					>
						{tab.label}
						{tab.count !== undefined && (
							<span className='text-xs opacity-80'>{tab.count}</span>
						)}
					</button>
				)
			})}
		</div>
	)
}
