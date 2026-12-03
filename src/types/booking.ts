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

export interface CreateBookingPayload {
	vehicleId: string
	startDate: string
	endDate: string
	pickupCity: string
	returnCity: string
	promoCode?: string
	phoneNumber: string
}

export interface BookingQuote {
	available: boolean
	pickupCity: string
	pickupCityName: string
	returnCity: string
	returnCityName: string
	isReturnCityLocked: boolean
	rentalDays: number
	pricePerDay: number
	rentalSubtotal: number
	isOneWay: boolean
	oneWayFee: number
	discountAmount: number
	totalPrice: number
	error: string | null
}
