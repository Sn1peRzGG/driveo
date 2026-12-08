import { LOG_EVENTS, type LogLevel } from '@/src/types/logs'

const LEVEL_STYLES: Record<LogLevel, string> = {
	info: 'bg-sky-500/10 text-sky-500 border-sky-500/25',
	warn: 'bg-amber-500/10 text-amber-500 border-amber-500/25',
	error: 'bg-red-500/10 text-red-500 border-red-500/25',
}

const METHOD_STYLES: Record<string, string> = {
	GET: 'text-sky-500',
	POST: 'text-emerald-500',
	PUT: 'text-amber-500',
	PATCH: 'text-amber-500',
	DELETE: 'text-red-500',
}

const baseBadge =
	'inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-semibold whitespace-nowrap'

export function LogLevelBadge({ level }: { level: LogLevel }) {
	return (
		<span
			className={`${baseBadge} uppercase tracking-wide ${LEVEL_STYLES[level]}`}
		>
			{level}
		</span>
	)
}

export function MethodBadge({ method }: { method: string }) {
	return (
		<span
			className={`font-mono text-xs font-bold ${METHOD_STYLES[method] ?? 'text-text-muted'}`}
		>
			{method}
		</span>
	)
}

export function StatusCodeBadge({ code }: { code: number }) {
	const style =
		code >= 500
			? LEVEL_STYLES.error
			: code >= 400
				? LEVEL_STYLES.warn
				: code >= 300
					? 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
					: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'

	return <span className={`${baseBadge} font-mono ${style}`}>{code}</span>
}

export function ResultBadge({ success }: { success: boolean }) {
	return (
		<span
			className={`${baseBadge} ${success ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25' : LEVEL_STYLES.error}`}
		>
			{success ? 'Success' : 'Failed'}
		</span>
	)
}

export function ActionBadge({ action }: { action: string }) {
	const style =
		action === 'DELETE'
			? LEVEL_STYLES.error
			: action === 'CREATE'
				? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'
				: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25'

	return (
		<span className={`${baseBadge} ${style}`}>{action.replace(/_/g, ' ')}</span>
	)
}

export function EventBadge({ event }: { event: string }) {
	const label = LOG_EVENTS.find(item => item.value === event)?.label ?? event
	const style = event.includes('FAILED')
		? LEVEL_STYLES.error
		: event === 'USER_REGISTERED'
			? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'
			: event === 'ACCOUNT_DELETED'
				? LEVEL_STYLES.warn
				: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25'

	return <span className={`${baseBadge} ${style}`}>{label}</span>
}
