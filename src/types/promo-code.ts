import { Vehicle } from './vehicle'

export type PromoCodeType = 'GLOBAL' | 'PER_VEHICLE'

export interface PromoCode {
	_id: string
	code: string
	type: PromoCodeType
	vehicle?: Vehicle | string
	discountPercentage: number
	startDate: string
	endDate: string
	usageLimit: number
	usageCount: number
	createdAt?: string
	updatedAt?: string
}

export interface CreatePromoCodePayload {
	code: string
	type: PromoCodeType
	vehicle?: string
	discountPercentage: number
	startDate: string
	endDate: string
	usageLimit?: number
}
