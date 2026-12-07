import { Vehicle } from './vehicle'

export type UserRole = 'USER' | 'ADMIN' | 'FLEET_ADMIN' | 'SYSADMIN' | 'OWNER'

export const ROLE_WEIGHT: Record<string, number> = {
	ADMIN: 1,
	FLEET_ADMIN: 2,
	SYSADMIN: 3,
	OWNER: 4,
}

export interface User {
	_id: string
	email: string
	firstName: string
	lastName: string
	birthDate: string
	phoneNumber: string
	city: string
	role: UserRole
	avatarUrl: string
	savedVehicles: Array<Vehicle>
	createdAt: string
	updatedAt: string
}
