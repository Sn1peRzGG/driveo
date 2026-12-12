export interface AdminBrand {
	_id: string
	name: string
	createdAt: string
}

export interface AdminModel {
	_id: string
	name: string
	brand?: string | { _id: string; name?: string } | null
	createdAt: string
}

export const getModelBrandId = (model: Pick<AdminModel, 'brand'>) =>
	(model.brand && typeof model.brand === 'object'
		? model.brand._id
		: model.brand) || ''

export interface AdminCity {
	_id: string
	name: string
	createdAt: string
}

export interface AdminOneWayFee {
	_id: string
	originCity: { _id: string; name: string } | null
	destinationCity: { _id: string; name: string } | null
	fee: number
	createdAt: string
	updatedAt: string
}
