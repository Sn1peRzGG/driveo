export type LogKind = 'global' | 'admin'
export type LogLevel = 'info' | 'warn' | 'error'

export interface GlobalLog {
	_id: string
	level: LogLevel
	method: string
	path: string
	query?: string
	statusCode: number
	durationMs: number
	ip?: string
	userAgent?: string
	userId?: string | null
	userRole?: string | null
	event?: string
	eventEmail?: string
	eventUserId?: string
	errorMessage?: string
	createdAt: string
}

export interface AdminLog {
	_id: string
	actorId: string
	actorRole: string
	actorName: string
	actorEmail: string
	action: string
	resource: string
	resourceId?: string
	method: string
	path: string
	statusCode: number
	success: boolean
	details?: unknown
	fileCount: number
	ip?: string
	errorMessage?: string
	createdAt: string
}

export const LOG_EVENTS = [
	{ value: 'USER_REGISTERED', label: 'Account created' },
	{ value: 'REGISTRATION_FAILED', label: 'Registration failed' },
	{ value: 'LOGIN_SUCCESS', label: 'Login' },
	{ value: 'LOGIN_FAILED', label: 'Login failed' },
	{ value: 'LOGOUT', label: 'Logout' },
	{ value: 'PASSWORD_RESET_REQUESTED', label: 'Password reset requested' },
	{ value: 'PASSWORD_RESET_COMPLETED', label: 'Password reset' },
	{ value: 'PASSWORD_RESET_FAILED', label: 'Password reset failed' },
	{ value: 'ACCOUNT_DELETED', label: 'Account deleted' },
] as const

export type LogEntry = GlobalLog | AdminLog

export interface LogsPage {
	data: LogEntry[]
	meta: { total: number; page: number; limit: number; pages: number }
}
