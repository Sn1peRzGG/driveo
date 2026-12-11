import type { UserRole } from '@/src/types/user'

const ROLE_RANK: Record<UserRole, number> = {
	USER: 0,
	ADMIN: 1,
	FLEET_ADMIN: 2,
	SYSADMIN: 3,
	OWNER: 4,
}

const rolesFrom = (minRole: UserRole) =>
	(Object.keys(ROLE_RANK) as UserRole[]).filter(
		role => ROLE_RANK[role] >= ROLE_RANK[minRole],
	)

export const STAFF_ROLES: UserRole[] = rolesFrom('ADMIN')
export const BACK_OFFICE_ROLES: UserRole[] = rolesFrom('ADMIN')
export const FLEET_ROLES: UserRole[] = rolesFrom('FLEET_ADMIN')
export const SYSTEM_ROLES: UserRole[] = rolesFrom('SYSADMIN')

const SYSADMIN_ASSIGNABLE: UserRole[] = ['USER', 'ADMIN', 'FLEET_ADMIN']
const OWNER_ASSIGNABLE: UserRole[] = [
	'USER',
	'ADMIN',
	'FLEET_ADMIN',
	'SYSADMIN',
]

const ROUTE_ACCESS: { prefix: string; roles: UserRole[] }[] = [
	{ prefix: '/admin/bookings', roles: BACK_OFFICE_ROLES },
	{ prefix: '/admin/vehicles', roles: BACK_OFFICE_ROLES },
	{ prefix: '/admin/users', roles: BACK_OFFICE_ROLES },
	{ prefix: '/admin/contacts', roles: BACK_OFFICE_ROLES },
	{ prefix: '/admin/brands', roles: FLEET_ROLES },
	{ prefix: '/admin/models', roles: FLEET_ROLES },
	{ prefix: '/admin/categories', roles: FLEET_ROLES },
	{ prefix: '/admin/cities', roles: FLEET_ROLES },
	{ prefix: '/admin/one-way-fees', roles: FLEET_ROLES },
	{ prefix: '/admin/promo-codes', roles: FLEET_ROLES },
	{ prefix: '/admin/logs', roles: SYSTEM_ROLES },
]

interface Actor {
	_id: string
	role: string
}

export function hasRole(role: string | null | undefined, allowed: UserRole[]) {
	return !!role && allowed.includes(role.toUpperCase() as UserRole)
}

export function canAccessRoute(
	role: string | null | undefined,
	pathname: string,
) {
	if (pathname === '/admin' || pathname === '/admin/') {
		return hasRole(role, BACK_OFFICE_ROLES)
	}

	const rule = ROUTE_ACCESS.find(
		({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
	)

	return hasRole(role, rule ? rule.roles : SYSTEM_ROLES)
}

export function canEditUser(
	actorRole: string | null | undefined,
	targetRole: string,
) {
	if (!hasRole(actorRole, BACK_OFFICE_ROLES)) return false
	return targetRole !== 'OWNER' || actorRole?.toUpperCase() === 'OWNER'
}

export function canDeleteUser(actor: Actor, target: Actor) {
	if (!hasRole(actor.role, SYSTEM_ROLES)) return false
	if (actor._id === target._id) return false
	return target.role !== 'OWNER'
}

export function assignableRoles(
	actorRole: string | null | undefined,
	targetRole: string,
): UserRole[] {
	if (targetRole === 'OWNER') return []
	const role = actorRole?.toUpperCase()
	if (role === 'OWNER') return OWNER_ASSIGNABLE
	if (role === 'SYSADMIN') {
		return targetRole === 'SYSADMIN' ? [] : SYSADMIN_ASSIGNABLE
	}
	return []
}
