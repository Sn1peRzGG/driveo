import { Car, Clock, CreditCard, FileText, ShieldAlert } from 'lucide-react'

export const TERMS_SECTIONS = [
	{
		id: 'eligibility',
		icon: FileText,
		title: '1. Driver Eligibility & Account Verification',
		items: [
			'Renters must be at least 21 years old (25+ for luxury, sports, or high-performance vehicle categories) and hold a valid, full driver’s license for at least 12 months prior to pickup.',
			'All renters must provide accurate personal information during registration, including legal full name, date of birth, valid contact details, and a clear photo of a valid driver’s license.',
			'International renters from outside the European Economic Area (EEA) must present both their national driver’s license and an International Driving Permit (IDP) at pickup.',
			'Only drivers explicitly registered and approved on the rental agreement are permitted to operate the vehicle.',
		],
	},
	{
		id: 'bookings',
		icon: Clock,
		title: '2. Reservations, Cancellations & Modifications',
		items: [
			'A reservation is confirmed once submitted through the Driveo platform and verified for vehicle availability.',
			'Free cancellation is available up to 24 hours before the scheduled pickup time. Cancellations made within 24 hours of pickup may incur a late-cancellation fee equivalent to one rental day.',
			'Late pickups exceeding 60 minutes without prior notice may result in the reservation being marked as a no-show and released.',
			'Rental extensions must be requested through your account or support team at least 6 hours before the scheduled return time and are subject to vehicle availability.',
		],
	},
	{
		id: 'pricing',
		icon: CreditCard,
		title: '3. Pricing, Deposits & One-Way Rentals',
		items: [
			'Rental rates are calculated on a 24-hour daily cycle based on your selected pickup and return timestamps.',
			'If your return city differs from your pickup city, an additional One-Way Relocation Fee will automatically be calculated and displayed in your booking quote before confirmation.',
			'A refundable security deposit may be held at pickup to cover potential damage, traffic fines, or fuel discrepancies, and is released within 5-7 business days after safe vehicle inspection.',
			'Renters are responsible for all tolls, parking fees, congestion charges, and traffic violations incurred during the active rental period.',
		],
	},
	{
		id: 'vehicle-use',
		icon: Car,
		title: '4. Permitted Vehicle Use & Fuel Policy',
		items: [
			'Vehicles are supplied with a full tank of fuel (or minimum 80% battery charge for electric vehicles) and must be returned at the same level to avoid refueling service charges.',
			'Smoking, vaping, and transporting unapproved pets inside any Driveo vehicle are strictly prohibited and subject to a specialized interior cleaning fee.',
			'Vehicles may not be used for racing, off-road driving, towing, commercial ride-hailing, sub-leasing, or driving under the influence of alcohol or controlled substances.',
			'Cross-border travel outside Germany requires prior written authorization from Driveo before departure.',
		],
	},
	{
		id: 'accidents',
		icon: ShieldAlert,
		title: '5. Insurance, Damage & Roadside Assistance',
		items: [
			'All Driveo rentals include standard third-party liability insurance and Collision Damage Waiver (CDW) subject to the deductible stated in your booking agreement.',
			'In the event of an accident, theft, or mechanical breakdown, the renter must immediately contact local emergency services (if applicable) and notify Driveo Roadside Support.',
			'Failure to obtain a police report in the event of an accident or third-party damage may void insurance coverage and leave the renter liable for full repair costs.',
		],
	},
]
