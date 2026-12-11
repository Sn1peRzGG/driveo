'use client'

import {
	buildAreaPath,
	buildLinePath,
	toChartPoints,
} from '@/src/lib/chartPaths'
import { useId } from 'react'

interface SparklineProps {
	values: number[]
	className?: string
}

const WIDTH = 100
const HEIGHT = 32

export default function Sparkline({ values, className = '' }: SparklineProps) {
	const gradientId = `spark-${useId().replace(/:/g, '')}`
	const points = toChartPoints(values, WIDTH, HEIGHT, 2)

	return (
		<svg
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			preserveAspectRatio='none'
			className={`h-10 w-full ${className}`}
			aria-hidden
		>
			<defs>
				<linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
					<stop offset='0%' stopColor='currentColor' stopOpacity='0.25' />
					<stop offset='100%' stopColor='currentColor' stopOpacity='0' />
				</linearGradient>
			</defs>
			<path d={buildAreaPath(points, HEIGHT)} fill={`url(#${gradientId})`} />
			<path
				d={buildLinePath(points)}
				fill='none'
				stroke='currentColor'
				strokeWidth='1.75'
				strokeLinecap='round'
				vectorEffect='non-scaling-stroke'
			/>
		</svg>
	)
}
