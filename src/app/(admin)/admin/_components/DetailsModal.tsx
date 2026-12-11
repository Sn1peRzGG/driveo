'use client'

import { Info } from 'lucide-react'
import type { ReactNode } from 'react'
import AdminButton from './AdminButton'
import AdminModal from './AdminModal'

export interface DetailItem {
	label: string
	value: ReactNode
	wide?: boolean
}

interface DetailsModalProps {
	isOpen: boolean
	onClose: () => void
	title: string
	items: DetailItem[]
	children?: ReactNode
}

export default function DetailsModal({
	isOpen,
	onClose,
	title,
	items,
	children,
}: DetailsModalProps) {
	return (
		<AdminModal
			isOpen={isOpen}
			onClose={onClose}
			title={title}
			icon={<Info size={20} />}
			footer={
				<AdminButton variant='secondary' onClick={onClose}>
					Close
				</AdminButton>
			}
		>
			<dl className='grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4'>
				{items.map(item => (
					<div key={item.label} className={item.wide ? 'sm:col-span-2' : ''}>
						<dt className='text-xs font-semibold text-text-subtle'>
							{item.label}
						</dt>
						<dd className='mt-1 text-sm text-text-main wrap-break-words'>
							{item.value === '' || item.value == null ? '-' : item.value}
						</dd>
					</div>
				))}
			</dl>
			{children}
		</AdminModal>
	)
}
