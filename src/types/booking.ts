import { City } from './city'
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
	cancellationFee: number
	status: BookingStatus
	phoneNumber: string
	createdAt?: string
	updatedAt?: string
}
