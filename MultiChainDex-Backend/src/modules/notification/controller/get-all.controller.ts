import { Request, Response } from 'express'
import { Types } from 'mongoose'
import requestValidator from '@helpers/request-validator.helper'
import { GetAllDTO } from '../dto'
import databaseService, { AggregationPagination } from '@helpers/database-factory.helper'

// Fields available for sorting
export const sortFieldsOfGetAllNotifications = {
	key: ['createdAt'],
	object: {
		createdAt: 'createdAt',
	},
}

export default async function GetAll(req: Request, res: Response) {
	// Validate request
	const errors = await requestValidator(GetAllDTO, req.query)
	if (errors) {
		return res.unprocessableEntity({ errors })
	}

	const { search, startIndex, itemsPerPage, sortBy, sortValue } = req.query
	const { _id } = req.user
	const _user = Types.ObjectId.createFromHexString(_id.toString())
	const query = []

	// Filter
	query.push(
		databaseService.aggregationMatch({
			_account: _user,
		})
	)

	// Search
	if (search) {
		const searchText = search.toString()
		query.push(databaseService.aggregationSearch(['title', 'description'], searchText))
	}

	// Pagination
	const [_startIndex, _itemsPerPage] = [+startIndex, +itemsPerPage]

	// Sorting
	let sortObj = {
		[sortFieldsOfGetAllNotifications.object[sortFieldsOfGetAllNotifications.key[0]]]: -1,
	}
	if (sortBy && sortValue) {
		sortObj = { [sortFieldsOfGetAllNotifications.object[sortBy.toString()]]: Number(sortValue) }
	}

	// Projection
	const projection = {
		_account: 1,
		title: 1,
		description: 1,
		url: 1,
		readAt: 1,
		isRead: 1,
		metadata: 1,
		createdAt: 1,
	}

	const inputs: AggregationPagination = {
		_itemsPerPage,
		_startIndex,
		query,
		sortObj,
		projection,
	}
	const data = await databaseService.aggregationPagination(inputs, App.Models.Notification)

	return res.success({
		...data,
	})
}
