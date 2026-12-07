'use client'

import { BASE_URL } from '@/src/lib/api'
import { ImagePlus, X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'

interface ImageUploaderProps {
	existing: string[]
	files: File[]
	max?: number
	maxSizeMb?: number
	disabled?: boolean
	onRemoveExisting: (url: string) => void
	onAddFiles: (files: File[]) => void
	onRemoveFile: (index: number) => void
}

export default function ImageUploader({
	existing,
	files,
	max = 3,
	maxSizeMb = 4,
	disabled = false,
	onRemoveExisting,
	onAddFiles,
	onRemoveFile,
}: ImageUploaderProps) {
	const inputRef = useRef<HTMLInputElement>(null)
	const [error, setError] = useState<string | null>(null)

	const previews = useMemo(
		() => files.map(file => URL.createObjectURL(file)),
		[files],
	)

	useEffect(
		() => () => previews.forEach(url => URL.revokeObjectURL(url)),
		[previews],
	)

	const total = existing.length + files.length

	const handleSelect = (selected: FileList | null) => {
		if (!selected) return
		const incoming = Array.from(selected)

		if (incoming.some(file => !file.type.startsWith('image/'))) {
			setError('Only image files are allowed')
			return
		}
		if (incoming.some(file => file.size > maxSizeMb * 1024 * 1024)) {
			setError(`Each image must be ${maxSizeMb}MB or smaller`)
			return
		}
		if (total + incoming.length > max) {
			setError(`You can upload up to ${max} images`)
			return
		}

		setError(null)
		onAddFiles(incoming)
		if (inputRef.current) inputRef.current.value = ''
	}

	const tileClass =
		'relative h-24 w-24 overflow-hidden rounded-xl border border-border-main bg-main-bg'

	const removeButton = (onClick: () => void) => (
		<button
			type='button'
			disabled={disabled}
			onClick={onClick}
			aria-label='Remove image'
			className='absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer'
		>
			<X size={12} />
		</button>
	)

	return (
		<div className='space-y-2'>
			<div className='flex flex-wrap gap-3'>
				{existing.map(url => (
					<div key={url} className={tileClass}>
						<Image
							src={`${BASE_URL}${url}`}
							alt='Vehicle'
							width={96}
							height={96}
							className='h-full w-full object-contain'
							sizes='6rem'
						/>
						{removeButton(() => onRemoveExisting(url))}
					</div>
				))}

				{previews.map((url, index) => (
					<div key={url} className={tileClass}>
						<Image
							src={url}
							alt='New upload'
							width={96}
							height={96}
							className='h-full w-full object-contain'
							sizes='6rem'
						/>
						{removeButton(() => onRemoveFile(index))}
					</div>
				))}

				{total < max && (
					<button
						type='button'
						disabled={disabled}
						onClick={() => inputRef.current?.click()}
						className='flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border-strong text-text-muted hover:bg-ui-hover hover:text-text-main transition-colors cursor-pointer disabled:opacity-50'
					>
						<ImagePlus size={20} />
						<span className='text-xs font-semibold'>
							{total}/{max}
						</span>
					</button>
				)}
			</div>

			<input
				ref={inputRef}
				type='file'
				accept='image/*'
				multiple
				hidden
				onChange={event => handleSelect(event.target.files)}
			/>

			{error && <p className='text-xs text-red-500'>{error}</p>}
		</div>
	)
}
