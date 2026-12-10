import { UserRole } from '../types/user'

const STAFF_ROLES: UserRole[] = ['ADMIN', 'FLEET_ADMIN', 'SYSADMIN', 'OWNER']

export function hasAccess(userRole: UserRole | undefined): boolean {
	if (!userRole) return false
	return STAFF_ROLES.includes(userRole)
}
