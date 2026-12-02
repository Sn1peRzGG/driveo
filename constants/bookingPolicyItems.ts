import {
	CalendarCheck,
	CreditCard,
	MapPin,
	RefreshCw,
	ShieldAlert,
	XCircle,
} from 'lucide-react'

export const BOOKING_POLICY_SECTIONS = [
	{
		id: 'reservations-dates',
		title: '1. Reservations & Rental Period',
		icon: CalendarCheck,
		items: [
			'All bookings are calculated on a full-day basis in UTC. Both your selected Start Date and End Date are included in the total rental period.',
			'Reservations cannot be placed for past dates, and the return date must be on or after the pickup date.',
			'Once submitted, your booking is placed in PENDING status while Driveo verifies vehicle readiness and confirms your reservation.',
			'You must provide a valid, reachable international phone number at the time of booking so our dispatch team can coordinate handover.',
		],
	},
	{
		id: 'locations-routing',
		title: '2. Pickup, Return & One-Way Routing',
		icon: MapPin,
		items: [
			'Your Pickup City is automatically assigned based on the vehicle’s scheduled location on your selected start date.',
			'One-way rentals between supported cities are permitted and incur an applicable One-Way Relocation Fee displayed in your Rental Summary before confirmation.',
			'48-Hour Turnaround Lock: If another customer has a confirmed booking on the same vehicle within 48 hours of your scheduled return, your Return City is automatically locked to match the next booking’s pickup location.',
		],
	},
	{
		id: 'pricing-fees',
		title: '3. Pricing & Fee Calculation',
		icon: CreditCard,
		items: [
			'Your Estimated Total consists of the vehicle’s daily rate multiplied by the inclusive number of rental days, plus any applicable one-way route fee.',
			'Quoted prices and availability are locked at the moment your booking transaction is confirmed.',
		],
	},
	{
		id: 'cancellation-policy',
		title: '4. Cancellation & Tiered Fee Policy',
		icon: XCircle,
		items: [
			'More than 7 days (168+ hours) before pickup: 0% fee (Free cancellation). You receive a full release with no penalty.',
			'48 hours to 7 days before pickup: 25% of the total booking value will be charged as a cancellation fee.',
			'Less than 48 hours before pickup / No-show: 50% of the total booking value (or a flat 1-day rental charge minimum) will be charged.',
			'Self-service cancellation is available via your Account Dashboard while your booking is in PENDING or CONFIRMED status.',
		],
	},
	{
		id: 'modifications-no-shows',
		title: '5. Schedule Changes & Late Returns',
		icon: RefreshCw,
		items: [
			'To change rental dates or drop-off cities after a booking is placed, you must cancel the existing PENDING or CONFIRMED reservation and submit a new booking subject to current fleet availability.',
			'Returning a vehicle later than the agreed End Date without prior approval may disrupt subsequent customer bookings and incur additional daily charges and relocation penalties.',
		],
	},
	{
		id: 'driver-requirements',
		title: '6. Driver Eligibility & Handover',
		icon: ShieldAlert,
		items: [
			'The primary driver must be at least 18 years old and hold a valid driver’s license recognized in Germany and the EU.',
			'Driveo reserves the right to cancel a PENDING booking if the vehicle becomes unexpectedly unavailable due to maintenance, safety recalls, or damage from a prior rental.',
		],
	},
]
