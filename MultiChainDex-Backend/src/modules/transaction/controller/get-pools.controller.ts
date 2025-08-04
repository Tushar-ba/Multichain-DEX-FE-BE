import '@core/declarations'
import requestValidator from '@helpers/request-validator.helper'
import { Request, Response } from 'express'
import { GetPoolsDTO } from '../dto/index'
import databaseService, { AggregationPagination } from '@helpers/database-factory.helper'

export const sortFieldsOfGetPools = {
	key: ['createdAt', 'tvl', 'oneDayVolume', 'oneWeekVolume', 'oneDayTransactionCount', 'apr'],
	object: {
		createdAt: 'createdAt',
		tvl: 'tvl',
		oneDayVolume: 'oneDayVolume',
		oneWeekVolume: 'oneWeekVolume',
		oneDayTransactionCount: 'oneDayTransactionCount',
		apr: 'apr',
	},
}

export default async function GetPools(req: Request, res: Response) {
	// Validate request
	const error = await requestValidator(GetPoolsDTO, req.query)
	if (error) {
		return res.unprocessableEntity({ message: error })
	}

	const { startIndex, itemsPerPage, sortBy, sortValue, search } = req.query
	const query = []
	const oneDayAgo = new Date()
	oneDayAgo.setDate(oneDayAgo.getDate() - 1)
	const oneWeekAgo = new Date()
	oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
	const tvlFilterObj: any = {
		type: { $in: ['Add', 'Remove'] },
	}
	const volumeFilterObj: any = {
		type: { $in: ['Swap'] },
	}

	// Lookup
	query.push(
		...databaseService.aggregationLookup('tokens', 'token1', '_id', 'token1', [
			databaseService.aggregationProject({
				ticker: 1,
				name: 1,
				img: 1,
			}),
		])
	)
	query.push(
		...databaseService.aggregationLookup('tokens', 'token2', '_id', 'token2', [
			databaseService.aggregationProject({
				ticker: 1,
				name: 1,
				img: 1,
			}),
		])
	)
	query.push(
		databaseService.aggregationLookup(
			'liquidity-transactions',
			'_id',
			'pool_id',
			'liquidityTransactionsForTvl',
			[
				databaseService.aggregationMatch(tvlFilterObj),
				databaseService.aggregationSort({
					createdAt: 1,
				}),
				databaseService.aggregationGroup({
					_id: 1,
					id: { $last: '$_id' },
					lastLatestReserve1: { $last: '$latestReserve1' },
					lastLatestReserve2: { $last: '$latestReserve2' },
					lastPriceToken1: { $last: '$priceToken1' },
					lastPriceToken2: { $last: '$priceToken2' },
				}),
				databaseService.aggregationAddFields({
					tvl: {
						$add: [
							{ $multiply: ['$lastLatestReserve1', '$lastPriceToken1'] },
							{ $multiply: ['$lastLatestReserve2', '$lastPriceToken2'] },
						],
					},
				}),
			]
		)[0]
	)
	query.push(
		databaseService.aggregationLookup(
			'liquidity-transactions',
			'_id',
			'pool_id',
			'liquidityTransactionsForOneDayVolume',
			[
				databaseService.aggregationMatch({
					...volumeFilterObj,
					createdAt: { $gte: oneDayAgo },
				}),
				databaseService.aggregationSort({
					createdAt: 1,
				}),
				databaseService.aggregationGroup({
					_id: 1,
					tradeVolume: { $sum: '$tradeVolume' },
				}),
			]
		)[0]
	)
	query.push(
		databaseService.aggregationLookup(
			'liquidity-transactions',
			'_id',
			'pool_id',
			'liquidityTransactionsForOneWeekVolume',
			[
				databaseService.aggregationMatch({
					...volumeFilterObj,
					createdAt: { $gte: oneWeekAgo },
				}),
				databaseService.aggregationSort({
					createdAt: 1,
				}),
				databaseService.aggregationGroup({
					_id: 1,
					tradeVolume: { $sum: '$tradeVolume' },
				}),
			]
		)[0]
	)
	query.push(
		databaseService.aggregationLookup(
			'liquidity-transactions',
			'_id',
			'pool_id',
			'transactions',
			[
				databaseService.aggregationMatch({
					createdAt: { $gte: oneDayAgo },
				}),
				databaseService.aggregationSort({
					createdAt: 1,
				}),
				databaseService.aggregationGroup({
					_id: 1,
					transactionCount: { $sum: 1 },
				}),
			]
		)[0]
	)

	query.push(
		databaseService.aggregationAddFields({
			tvl: {
				$ifNull: [{ $arrayElemAt: ['$liquidityTransactionsForTvl.tvl', 0] }, 0],
			},
		})
	)
	query.push(
		databaseService.aggregationAddFields({
			oneDayVolume: {
				$ifNull: [
					{ $arrayElemAt: ['$liquidityTransactionsForOneDayVolume.tradeVolume', 0] },
					0,
				],
			},
		})
	)
	query.push(
		databaseService.aggregationAddFields({
			oneWeekVolume: {
				$ifNull: [
					{ $arrayElemAt: ['$liquidityTransactionsForOneWeekVolume.tradeVolume', 0] },
					0,
				],
			},
		})
	)
	query.push(
		databaseService.aggregationAddFields({
			transactionFee: { $multiply: ['$oneWeekVolume', 0.003] },
		})
	)
	query.push(
		databaseService.aggregationAddFields({
			estimatedAnnualFee: {
				$divide: [{ $multiply: ['$transactionFee', 365] }, 7],
			},
		})
	)
	query.push(
		databaseService.aggregationAddFields({
			apr: {
				$multiply: [
					{
						$cond: [
							{ $ne: ['$tvl', 0] },
							{ $divide: ['$estimatedAnnualFee', '$tvl'] },
							0,
						],
					},
					100,
				],
			},
		})
	)
	query.push(
		databaseService.aggregationAddFields({
			oneDayTransactionCount: {
				$ifNull: [{ $arrayElemAt: ['$transactions.transactionCount', 0] }, 0],
			},
		})
	)
	query.push(
		databaseService.aggregationAddFields({
			lastLatestReserve1: {
				$ifNull: [
					{ $arrayElemAt: ['$liquidityTransactionsForTvl.lastLatestReserve1', 0] },
					0,
				],
			},
			lastLatestReserve2: {
				$ifNull: [
					{ $arrayElemAt: ['$liquidityTransactionsForTvl.lastLatestReserve2', 0] },
					0,
				],
			},
		})
	)

	// Match
	query.push(
		databaseService.aggregationMatch({
			lastLatestReserve1: { $gt: 0 },
			lastLatestReserve2: { $gt: 0 },
		})
	)

	// Search
	if (search) {
		const searchText = search.toString()
		query.push(databaseService.aggregationSearch(['poolName'], searchText))
	}

	// Sorting
	let sortObj: any = { [sortFieldsOfGetPools.object[sortFieldsOfGetPools.key[0]]]: -1 }
	if (sortBy && sortValue) {
		sortObj = { [sortFieldsOfGetPools.object[sortBy.toString()]]: Number(sortValue) }
	}

	// Pagination setup
	const [_startIndex, _itemsPerPage] = [+startIndex, +itemsPerPage]

	// Projection
	const projection = {
		poolName: 1,
		token1: 1,
		token2: 1,
		tvl: 1,
		oneDayVolume: 1,
		oneWeekVolume: 1,
		oneDayTransactionCount: 1,
		apr: 1,
		lastLatestReserve1: 1,
		lastLatestReserve2: 1,
	}

	const inputs: AggregationPagination = {
		_itemsPerPage,
		_startIndex,
		query,
		sortObj,
		projection,
	}
	const data = await databaseService.aggregationPagination(inputs, App.Models.Pool)

	return res.success({
		...data,
	})
}
