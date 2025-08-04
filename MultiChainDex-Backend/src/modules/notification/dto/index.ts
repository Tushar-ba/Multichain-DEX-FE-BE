import joi from 'joi'
// import { sortFieldsOfGetAllNotifications } from '../controller/get-all.controller'

export const GetAllDTO = joi.object({
	startIndex: joi.number().positive().optional(),
	itemsPerPage: joi.number().positive().optional(),
	sortBy: joi
		.string()
		// .valid(...sortFieldsOfGetAllNotifications.key)
		.optional(),
	sortValue: joi.string().valid('-1', '1').optional(),
	search: joi.string().optional().allow(''),
})

export const MarkAsReadDTO = joi.object({
	_notification: joi.string().optional(),
	isMarkAsAllRead: joi.boolean().optional(),
})
