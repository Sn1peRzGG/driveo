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
