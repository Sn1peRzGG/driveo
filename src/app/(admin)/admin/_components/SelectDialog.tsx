'use client'

import DropdownInput, {
	type DropdownOption,
} from '@/src/components/ui/DropdownInput'
import { ListChecks } from 'lucide-react'
import { useEffect, useState } from 'react'
import AdminButton from './AdminButton'
import AdminField from './AdminField'
import AdminModal from './AdminModal'

interface SelectDialogProps {
	isOpen: boolean
	onClose: () => void
	onConfirm: (value: string) => void
	title: string
	description?: string
	fieldLabel: string
	options: DropdownOption[]
	initialValue?: string
	confirmText?: string
	isLoading?: boolean
}

export default function SelectDialog({
	isOpen,
	onClose,
	onConfirm,
	title,
	description,
	fieldLabel,
	options,
	initialValue = '',
	confirmText = 'Save',
	isLoading = false,
}: SelectDialogProps) {
	const [value, setValue] = useState(initialValue)

	useEffect(() => {
		if (isOpen) setValue(initialValue)
	}, [isOpen, initialValue])

	return (
		<AdminModal
			isOpen={isOpen}
			onClose={onClose}
			title={title}
			icon={<ListChecks size={20} />}
			size='sm'
			isLoading={isLoading}
			footer={
				<>
					<AdminButton
						variant='secondary'
						onClick={onClose}
						disabled={isLoading}
					>
						Cancel
					</AdminButton>
					<AdminButton
						onClick={() => onConfirm(value)}
						isLoading={isLoading}
						disabled={!value || value === initialValue}
					>
						{confirmText}
					</AdminButton>
				</>
			}
		>
			{description && (
				<p className='text-sm text-text-muted leading-relaxed'>{description}</p>
			)}
			<div className='min-h-60'>
				<AdminField label={fieldLabel} as='div'>
					<DropdownInput
						portal
						label={fieldLabel}
						options={options}
						selected={value}
						onSelect={setValue}
					/>
				</AdminField>
			</div>
		</AdminModal>
	)
}
