'use client'

import {
	buildAreaPath,
	buildLinePath,
	toChartPoints,
} from '@/src/lib/chartPaths'
import type { SeriesPoint } from '@/src/lib/dashboardStats'
import { useId, useRef, useState } from 'react'

interface RevenueChartProps {
	series: SeriesPoint[]
	formatValue: (value: number) => string
}

const WIDTH = 100
const HEIGHT = 50
const GRID_LINES = [25, 50, 75]

export default function RevenueChart({
	series,
	formatValue,
}: RevenueChartProps) {
	const gradientId = `revenue-${useId().replace(/:/g, '')}`
	const containerRef = useRef<HTMLDivElement>(null)
	const [hoverIndex, setHoverIndex] = useState<number | null>(null)

	const values = series.map(point => point.value)
	const max = Math.max(...values, 0)
	const points = toChartPoints(values, WIDTH, HEIGHT, 4)
	const hovered = hoverIndex !== null ? points[hoverIndex] : null
	const hoveredPoint = hoverIndex !== null ? series[hoverIndex] : null

	const handleMove = (clientX: number) => {
		const rect = containerRef.current?.getBoundingClientRect()
		if (!rect || series.length === 0) return
		const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
		setHoverIndex(Math.round(ratio * (series.length - 1)))
	}

	const tooltipShift =
		hovered && hovered.x > 70
			? '-100%'
			: hovered && hovered.x < 30
				? '0%'
				: '-50%'

	return (
		<div className='px-5 pb-5 pt-4 sm:px-6'>
			<div
				ref={containerRef}
				className='relative h-56 cursor-crosshair select-none text-primary'
				onMouseMove={event => handleMove(event.clientX)}
				onMouseLeave={() => setHoverIndex(null)}
				onTouchMove={event => handleMove(event.touches[0].clientX)}
				onTouchEnd={() => setHoverIndex(null)}
			>
				{GRID_LINES.map(line => (
					<div
						key={line}
						className='absolute inset-x-0 border-t border-dashed border-border-main/60'
						style={{ top: `${line}%` }}
					/>
				))}

				<span className='absolute left-0 top-0 font-mono text-[10px] text-text-subtle'>
					{formatValue(max)}
				</span>

				<svg
					viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
					preserveAspectRatio='none'
					className='absolute inset-0 h-full w-full'
					aria-hidden
				>
					<defs>
						<linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
							<stop offset='0%' stopColor='currentColor' stopOpacity='0.28' />
							<stop offset='100%' stopColor='currentColor' stopOpacity='0' />
						</linearGradient>
					</defs>
					<path
						d={buildAreaPath(points, HEIGHT)}
						fill={`url(#${gradientId})`}
					/>
					<path
						d={buildLinePath(points)}
						fill='none'
						stroke='currentColor'
						strokeWidth='2.25'
						strokeLinecap='round'
						vectorEffect='non-scaling-stroke'
					/>
				</svg>

				{hovered && hoveredPoint && (
					<>
						<div
							className='pointer-events-none absolute inset-y-0 border-l border-dashed border-primary/40 transition-[left] duration-75'
							style={{ left: `${hovered.x}%` }}
						/>
						<div
							className='pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-75'
							style={{
								left: `${hovered.x}%`,
								top: `${(hovered.y / HEIGHT) * 100}%`,
							}}
						>
							<span className='absolute -inset-2 rounded-full bg-primary/20 transition-transform duration-150 scale-125' />
							<span className='relative block h-3.5 w-3.5 scale-125 rounded-full border-2 border-card-bg bg-primary shadow transition-transform duration-150' />
						</div>
						<div
							className='pointer-events-none absolute top-1 z-10 whitespace-nowrap rounded-lg border border-border-main bg-card-bg px-3 py-2 shadow-lg transition-[left,transform] duration-100'
							style={{
								left: `${hovered.x}%`,
								transform: `translateX(${tooltipShift})`,
							}}
						>
							<p className='text-[11px] font-semibold text-text-muted'>
								{hoveredPoint.label}
							</p>
							<p className='font-mono text-sm font-bold text-text-main'>
								{formatValue(hoveredPoint.value)}
							</p>
						</div>
					</>
				)}
			</div>

			<div className='mt-2 flex justify-between font-mono text-[10px] text-text-subtle'>
				<span>{series[0]?.label}</span>
				<span>{series[Math.floor(series.length / 2)]?.label}</span>
				<span>{series[series.length - 1]?.label}</span>
			</div>
		</div>
	)
}
