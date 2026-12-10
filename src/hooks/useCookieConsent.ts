'use client'

import { useCallback, useEffect, useState } from 'react'

export type CookieConsentStatus = 'accepted' | 'declined'

interface StoredConsent {
	status: CookieConsentStatus
	decidedAt: string
	version: number
}

const STORAGE_KEY = 'cookie-consent'
const CONSENT_VERSION = 1

function readConsent(): CookieConsentStatus | null {
	try {
		const raw = localStorage.getItem(STORAGE_KEY)
		if (!raw) return null

		const stored = JSON.parse(raw) as StoredConsent
		const isValid =
			stored.version === CONSENT_VERSION &&
			(stored.status === 'accepted' || stored.status === 'declined')

		return isValid ? stored.status : null
	} catch {
		return null
	}
}

function writeConsent(status: CookieConsentStatus) {
	try {
		const stored: StoredConsent = {
			status,
			decidedAt: new Date().toISOString(),
			version: CONSENT_VERSION,
		}
		localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
	} catch {
		return
	}
}

export function useCookieConsent() {
	const [status, setStatus] = useState<CookieConsentStatus | null>(null)
	const [isReady, setIsReady] = useState(false)

	useEffect(() => {
		setStatus(readConsent())
		setIsReady(true)

		const handleStorage = (event: StorageEvent) => {
			if (event.key === STORAGE_KEY) setStatus(readConsent())
		}

		window.addEventListener('storage', handleStorage)
		return () => window.removeEventListener('storage', handleStorage)
	}, [])

	const decide = useCallback((next: CookieConsentStatus) => {
		writeConsent(next)
		setStatus(next)
	}, [])

	return {
		status,
		isReady,
		accept: () => decide('accepted'),
		decline: () => decide('declined'),
	}
}
