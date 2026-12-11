export interface ChartPoint {
	x: number
	y: number
}

export function toChartPoints(
	values: number[],
	width: number,
	height: number,
	padding = 3,
): ChartPoint[] {
	const max = Math.max(...values, 1)
	const step = values.length > 1 ? width / (values.length - 1) : 0

	return values.map((value, index) => ({
		x: index * step,
		y: height - padding - (value / max) * (height - padding * 2),
	}))
}

export function buildLinePath(points: ChartPoint[]) {
	if (points.length === 0) return ''

	return points.reduce((path, point, index) => {
		if (index === 0) return `M ${point.x} ${point.y}`
		const previous = points[index - 1]
		const controlX = (previous.x + point.x) / 2
		return `${path} C ${controlX} ${previous.y}, ${controlX} ${point.y}, ${point.x} ${point.y}`
	}, '')
}

export function buildAreaPath(points: ChartPoint[], height: number) {
	if (points.length === 0) return ''
	const first = points[0]
	const last = points[points.length - 1]
	return `${buildLinePath(points)} L ${last.x} ${height} L ${first.x} ${height} Z`
}
