import { Brand } from './brand'
import { Category } from './category'
import { City } from './city'
import { Model } from './model'

type VehicleTransmission = 'AUTOMATIC' | 'MANUAL'
type VehicleFuelType = 'PETROL' | 'DIESEL' | 'HYBRID' | 'ELECTRIC'

export interface Vehicle {
	_id: string
	brand: Brand
	model: Model
	year: number
	description: string
	images: string[]
	category: Category
	city: City
	pricePerDay: number
	seats: number
	transmission: VehicleTransmission
	fuelType: VehicleFuelType
	doors: number
	type: string
	features: string[]
	isAvailable: boolean
	isDeleted: boolean
	createdAt: string
	updatedAt: string
}

export interface VehicleMetaOptions {
	brands: Brand[]
	models: Model[]
	categories: { _id: string; name: string }[]
	cities: { _id: string; name: string }[]
	transmissions: string[]
	fuelTypes: string[]
	seats: number[]
}
