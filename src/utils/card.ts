export function isValidLuhn(cardNumber: string): boolean {
	const digits = cardNumber.replace(/\D/g, '')
	const isAmex = /^3[47]/.test(digits)
	const expectedLength = isAmex ? 15 : 16

	if (digits.length !== expectedLength) return false

	let sum = 0
	let shouldDouble = false

	for (let i = digits.length - 1; i >= 0; i--) {
		let digit = parseInt(digits.charAt(i), 10)
		if (shouldDouble) {
			digit *= 2
			if (digit > 9) digit -= 9
		}
		sum += digit
		shouldDouble = !shouldDouble
	}

	return sum % 10 === 0
}

export function getCardBrand(cardNumber: string): string {
	const digits = cardNumber.replace(/\D/g, '')
	if (/^4/.test(digits)) return 'Visa'
	if (/^(5[1-5]|2(22[1-9]|2[3-9]|[3-6]|7[0-1]|720))/.test(digits))
		return 'Mastercard'
	if (/^3[47]/.test(digits)) return 'American Express'
	if (/^(6011|65|64[4-9])/.test(digits)) return 'Discover'
	return 'Card'
}

export function formatCardNumber(value: string): string {
	const rawDigits = value.replace(/\D/g, '')
	const isAmex = /^3[47]/.test(rawDigits)
	const digits = rawDigits.slice(0, isAmex ? 15 : 16)

	if (isAmex) {
		const p1 = digits.slice(0, 4)
		const p2 = digits.slice(4, 10)
		const p3 = digits.slice(10, 15)
		return [p1, p2, p3].filter(Boolean).join(' ')
	}

	return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function formatExpiryDate(value: string): string {
	const digits = value.replace(/\D/g, '').slice(0, 4)
	if (digits.length >= 3) {
		return `${digits.slice(0, 2)}/${digits.slice(2)}`
	}
	return digits
}

export function isValidExpiry(expiry: string): boolean {
	const match = expiry.match(/^(\d{2})\/(\d{2})$/)
	if (!match) return false

	const month = parseInt(match[1], 10)
	const year = 2000 + parseInt(match[2], 10)

	if (month < 1 || month > 12) return false

	const now = new Date()
	const currentYear = now.getFullYear()
	const currentMonth = now.getMonth() + 1

	if (year < currentYear) return false
	if (year === currentYear && month < currentMonth) return false

	return true
}

export function isValidCvc(cvc: string, isAmex: boolean): boolean {
	const digits = cvc.replace(/\D/g, '')
	return isAmex ? digits.length === 4 : digits.length === 3
}
