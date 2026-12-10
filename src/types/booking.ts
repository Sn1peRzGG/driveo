import { City } from './city'
import { PromoCode } from './promo-code'
import { Vehicle } from './vehicle'

export type BookingStatus =
	'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'

export interface Booking {
	_id: string
	user: string
	vehicle: Vehicle | string
	startDate: string
	endDate: string
	pickupCity: City | string
	returnCity: City | string
	totalPrice: number
	oneWayFee: number
	promoCode?: PromoCode | string
	discountAmount: number
	cancellationFee: number
	cancellationFeePaid: boolean
	status: BookingStatus
	phoneNumber: string
	createdAt?: string
	updatedAt?: string
}
