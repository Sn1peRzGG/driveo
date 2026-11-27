import { Database, Lock, Share2, ShieldCheck, UserCheck } from 'lucide-react'

export const PRIVACY_SECTIONS = [
	{
		id: 'data-collected',
		icon: Database,
		title: '1. Personal Data We Collect',
		items: [
			'Account & Identity Data: Full name, email address, phone number, date of birth, and encrypted account password.',
			'Verification Documents: Driver’s license images and identity verification details uploaded to confirm rental eligibility.',
			'Booking & Trip Records: Pickup and return cities, rental dates, selected vehicle categories, one-way fee calculations, and booking history.',
			'Support Communications: Messages, inquiries, and contact details submitted through our Contact Us form or roadside support channels.',
		],
	},
	{
		id: 'data-usage',
		icon: ShieldCheck,
		title: '2. How & Why We Process Your Data (GDPR)',
		items: [
			'Contract Fulfillment (Art. 6(1)(b) GDPR): To verify your driver eligibility, process vehicle reservations, calculate quotes, and manage active rentals.',
			'Legal & Insurance Compliance (Art. 6(1)(c) GDPR): To comply with German road traffic regulations, insurance coverage rules, and tax/accounting obligations.',
			'Customer Support & Safety (Art. 6(1)(f) GDPR): To respond to your inquiries, prevent fraudulent bookings, and provide 24/7 roadside assistance.',
		],
	},
	{
		id: 'data-sharing',
		icon: Share2,
		title: '3. Data Sharing & Third Parties',
		items: [
			'We never sell, rent, or trade your personal information to third parties for marketing purposes.',
			'Information is shared strictly when necessary with authorized fleet partners, insurance providers, payment processors, or legal authorities (e.g., in the event of traffic citations or accidents).',
			'All third-party service providers operate under strict Data Processing Agreements (DPAs) compliant with European Union data protection standards.',
		],
	},
	{
		id: 'security-retention',
		icon: Lock,
		title: '4. Data Security & Retention',
		items: [
			'Passwords are cryptographically hashed, and all data transfers between your browser and Driveo servers are encrypted via HTTPS/TLS.',
			'Driver’s license images and personal profile details are stored securely with restricted administrative access.',
			'We retain booking and invoicing records only as long as required by statutory commercial and tax retention laws, after which personal data is securely anonymized or deleted.',
		],
	},
	{
		id: 'user-rights',
		icon: UserCheck,
		title: '5. Your Privacy Rights',
		items: [
			'Access & Portability: You can view and update your personal details anytime in your account profile or request a copy of all data we hold about you.',
			'Rectification & Erasure: You have the right to correct inaccurate personal data or request permanent deletion of your account and personal records (subject to active bookings or legal retention obligations).',
			'Withdraw Consent: Where processing is based on consent, you may withdraw it at any time without affecting the lawfulness of prior processing.',
		],
	},
]
