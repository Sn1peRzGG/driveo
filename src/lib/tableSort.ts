export type SortValue = string | number | boolean | Date | null | undefined
export type SortDirection = 'asc' | 'desc'

export interface SortState {
	key: string
	direction: SortDirection
}

const collator = new Intl.Collator('de', { numeric: true, sensitivity: 'base' })

function normalize(value: SortValue): string | number | null {
	if (value === null || value === undefined || value === '') return null
	if (value instanceof Date) {
		const time = value.getTime()
		return Number.isNaN(time) ? null : time
	}
	if (typeof value === 'boolean') return value ? 1 : 0
	return value
}

export function compareValues(
	a: SortValue,
	b: SortValue,
	direction: SortDirection,
) {
	const left = normalize(a)
	const right = normalize(b)

	if (left === null && right === null) return 0
	if (left === null) return 1
	if (right === null) return -1

	const result =
		typeof left === 'number' && typeof right === 'number'
			? left - right
			: collator.compare(String(left), String(right))

	return direction === 'asc' ? result : -result
}

export function getNextSort(
	current: SortState | null,
	key: string,
): SortState | null {
	if (!current || current.key !== key) return { key, direction: 'asc' }
	if (current.direction === 'asc') return { key, direction: 'desc' }
	return null
}
