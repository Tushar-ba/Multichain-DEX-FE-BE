import databaseService, { AggregationPagination } from '@helpers/database-factory.helper'
import { Request, Response } from 'express'
import { Types } from 'mongoose'
export default async function GetPoolAllTransactions(req: Request, res: Response) {
	try {
		const { pool_id } = req.params
		const { startIndex, itemsPerPage } = req.query
		const _startIndex = +startIndex
		let _itemsPerPage = +itemsPerPage
		if (!_itemsPerPage) {
			_itemsPerPage = 10
		}
		const sortObj = { createdAt: -1 }
		const query = [
			{
				$match: {
					pool_id: new Types.ObjectId(pool_id),
					type: {
						$in: ['Add', 'Remove'],
					},
				},
			},
			{
				$lookup: {
					from: 'tokens',
					localField: 'token1',
					foreignField: '_id',
					as: 'token1',
				},
			},
			{
				$unwind: { path: '$token1', preserveNullAndEmptyArrays: true },
			},
			{
				$lookup: {
					from: 'tokens',
					localField: 'token2',
					foreignField: '_id',
					as: 'token2',
				},
			},
			{
				$unwind: { path: '$token2', preserveNullAndEmptyArrays: true },
			},
			{
				$lookup: {
					from: 'pools',
					localField: 'pool_id',
					foreignField: '_id',
					as: 'pool_id',
				},
			},
			{
				$unwind: { path: '$pool_id', preserveNullAndEmptyArrays: true },
			},
			{
				$addFields: {
					usd: {
						$add: [
							{ $multiply: ['$amountToken1', '$token1.price'] },
							{ $multiply: ['$amountToken2', '$token2.price'] },
						],
					},
				},
			},
		]

		const projection = {
			transactionHash: 1,
			accountWalletPublicAddress: 1,
			token1: 1,
			token2: 1,
			pool_id: 1,
			amountToken1: 1,
			amountToken2: 1,
			priceToken1: 1,
			priceToken2: 1,
			type: 1,
			usd: 1,
			createdAt: 1,
		}

		const inputs: AggregationPagination = {
			_itemsPerPage,
			_startIndex,
			query,
			sortObj,
			projection,
		}
		const data = await databaseService.aggregationPagination(inputs, App.Models.Liquidity)

		return res.success({
			...data,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
