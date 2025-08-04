import databaseService, { AggregationPagination } from '@helpers/database-factory.helper'
import { Request, Response } from 'express'

export default async function GetAllTxns(req: Request, res: Response) {
	try {
		const { sort, startIndex, itemsPerPage } = req.query
		const _startIndex = +startIndex
		let _itemsPerPage = +itemsPerPage
		if (!_itemsPerPage) {
			_itemsPerPage = 10
		}
		let sortObj = {}
		if (sort && sort.toString() !== '') {
			const sortArr = sort.toString().split('_')
			const sortBy = sortArr[0]
			const sortOrder = sortArr[1]
			sortObj = {
				[sortBy]: sortOrder.toLowerCase() === 'asc' ? 1 : -1,
			}
		} else {
			sortObj = { createdAt: -1 }
		}
		const query = [
			{
				$lookup: {
					from: 'tokens',
					localField: 'token1',
					foreignField: '_id',
					as: 'token1',
				},
			},
			{
				// Unwind token1 to de-array the populated result
				$unwind: { path: '$token1', preserveNullAndEmptyArrays: true },
			},
			{
				// Populate token2
				$lookup: {
					from: 'tokens', // Replace with the correct collection name for token2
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
			{
				$sort: sortObj,
			},
			// {
			// 	$skip: _startIndex && _startIndex > 0 ? (_startIndex - 1) * _itemsPerPage : 0,
			// },
			// {
			// 	$limit: _itemsPerPage,
			// },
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
