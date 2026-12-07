import { BASE_URL } from '@/src/lib/api'
import Image from 'next/image'

interface UserAvatarProps {
	name: string
	src?: string
	size?: number
}

export default function UserAvatar({ name, src, size = 36 }: UserAvatarProps) {
	const initials = name
		.split(' ')
		.filter(Boolean)
		.slice(0, 2)
		.map(part => part[0]?.toUpperCase())
		.join('')

	return (
		<div
			style={{ width: size, height: size }}
			className='shrink-0 overflow-hidden rounded-full border border-border-main bg-main-bg flex items-center justify-center text-xs font-bold text-text-muted'
		>
			{src ? (
				<Image
					src={`${BASE_URL}${src}`}
					alt={name}
					width={size}
					height={size}
					className='h-full w-full object-contain'
					sizes={`${size}px`}
				/>
			) : (
				initials || '?'
			)}
		</div>
	)
}
