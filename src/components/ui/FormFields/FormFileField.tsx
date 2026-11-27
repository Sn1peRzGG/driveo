import { ImageIcon, Upload, X } from 'lucide-react'
import Image from 'next/image'
import { FieldTooltip } from './FieldTooltip'
import { FieldError } from './FieldError'

interface FormFileFieldProps {
	label: string
	previewUrl: string | null
	error?: string | null
	disabled?: boolean
	tooltipText?: string
	onChange: (file: File) => void
	onError?: (error: string | null) => void
	onRemove?: () => void
}

export const FormFileField = ({
	label,
	previewUrl,
	error,
	disabled,
	tooltipText,
	onChange,
	onError,
	onRemove,
}: FormFileFieldProps) => {
	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return

		if (file.size > 4 * 1024 * 1024) {
			if (onError) onError('File size exceeds 4MB limit')
			return
		}

		if (onError) onError(null)
		onChange(file)
	}

	return (
		<div className='w-full space-y-1.5 text-left'>
			<label className='ml-0.5 text-sm font-semibold text-text-muted inline-flex items-center cursor-text'>
				{label}
				{tooltipText && <FieldTooltip text={tooltipText} />}
			</label>

			<div
				className={`flex items-center gap-4 p-3 bg-card-bg rounded-xl border transition-all ${
					error
						? 'border-accent focus-within:ring-4 focus-within:ring-accent/10'
						: 'border-border-main focus-within:border-primary focus-within:ring-4 focus-within:ring-[#64B496]/15'
				}`}
			>
				<div className='w-14 h-14 rounded-xl bg-main-bg border border-border-main overflow-hidden shrink-0 relative flex items-center justify-center text-text-subtle font-bold text-xs shadow-md dark:shadow-black/40'>
					{previewUrl ? (
						<Image
							src={previewUrl}
							alt='Preview'
							fill
							unoptimized
							className='object-cover'
						/>
					) : (
						<ImageIcon size={20} className='text-text-subtle/70' />
					)}
				</div>

				<div className='flex items-center gap-2.5 flex-1'>
					<label
						className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-card-bg border border-border-strong rounded-xl text-sm font-bold text-text-main shadow-sm transition-all active:scale-95 cursor-pointer select-none
              ${
								disabled
									? 'opacity-50 cursor-not-allowed'
									: 'hover:bg-ui-hover hover:border-primary/40 text-text-main'
							}`}
					>
						<Upload size={16} className='text-primary' />
						<span>{previewUrl ? 'Change Image' : 'Choose Image'}</span>
						<input
							type='file'
							accept='image/jpeg, image/png, image/webp'
							disabled={disabled}
							onChange={handleInputChange}
							className='hidden'
						/>
					</label>

					{previewUrl && onRemove && (
						<button
							type='button'
							disabled={disabled}
							onClick={onRemove}
							className='p-2.5 bg-card-bg border border-border-strong rounded-xl text-accent shadow-sm transition-all active:scale-95 cursor-pointer disabled:opacity-50 hover:bg-accent/10 hover:border-accent/30 hover:text-accent-hover'
							title='Remove image'
						>
							<X size={18} />
						</button>
					)}
				</div>
			</div>

			<FieldError error={error} />
		</div>
	)
}
