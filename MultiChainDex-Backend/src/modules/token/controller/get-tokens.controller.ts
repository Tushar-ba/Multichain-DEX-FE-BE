import '@core/declarations'
import requestValidator from '@helpers/request-validator.helper'
import { Request, Response } from 'express'
import { GetTokensDTO } from '../dto/index'
import databaseService, { AggregationPagination } from '@helpers/database-factory.helper'

export const sortFieldsOfGetTokens = {
	key: ['createdAt'],
	object: {
		createdAt: 'createdAt',
	},
}

export default async function GetTokens(req: Request, res: Response) {
	// Validate request
	const error = await requestValidator(GetTokensDTO, req.query)
	if (error) {
		return res.unprocessableEntity({ message: error })
	}

	const { startIndex, itemsPerPage, search, timePeriod, type } = req.query
	const query = []
	const onehourAgo = new Date()
	onehourAgo.setHours(onehourAgo.getHours() - 1)
	const oneDayAgo = new Date()
	oneDayAgo.setDate(oneDayAgo.getDate() - 1)
	const oneMonthAgo = new Date()
	oneMonthAgo.setDate(oneMonthAgo.getDate() - 30)
	const volumeFilterObj: any = {
		type: 'Swap',
	}
	const filterObj: any = {
		isActive: true,
		isDeleted: false,
	}
	const filterLastDate = new Date()
	if (timePeriod) {
		switch (timePeriod) {
			case '1d': {
				filterLastDate.setDate(filterLastDate.getDate() - 1)
				volumeFilterObj.createdAt = { $gte: filterLastDate }
				break
			}
			case '1w': {
				filterLastDate.setDate(filterLastDate.getDate() - 7)
				volumeFilterObj.createdAt = { $gte: filterLastDate }
				break
			}
			case '1m': {
				filterLastDate.setDate(filterLastDate.getDate() - 30)
				volumeFilterObj.createdAt = { $gte: filterLastDate }
				break
			}
			case '1y': {
				filterLastDate.setDate(filterLastDate.getDate() - 365)
				volumeFilterObj.createdAt = { $gte: filterLastDate }
				break
			}
			default:
				break
		}
	}

	// Filter
	query.push(databaseService.aggregationMatch(filterObj))

	// Lookup
	query.push(
		databaseService.aggregationLookup('pools', '_id', 'token1', 'token1Pools', [
			databaseService.aggregationMatch({
				isDisabled: false,
			}),
		])[0]
	)
	query.push(
		databaseService.aggregationLookup('pools', '_id', 'token2', 'token2Pools', [
			databaseService.aggregationMatch({
				isDisabled: false,
			}),
		])[0]
	)
	query.push(
		databaseService.aggregationLookup(
			'token_prices',
			'ticker',
			'ticker',
			'oneHourTokenPrices',
			[
				databaseService.aggregationMatch({
					createdAt: { $gte: onehourAgo },
				}),
				databaseService.aggregationSort({
					createdAt: -1,
				}),
			]
		)[0]
	)
	query.push(
		databaseService.aggregationLookup('token_prices', 'ticker', 'ticker', 'oneDayTokenPrices', [
			databaseService.aggregationMatch({
				createdAt: { $gte: oneDayAgo },
			}),
			databaseService.aggregationSort({
				createdAt: -1,
			}),
		])[0]
	)
	query.push(
		databaseService.aggregationLookup(
			'liquidity-transactions',
			'_id',
			'token1',
			'liquidityTransactions',
			[
				databaseService.aggregationMatch(volumeFilterObj),
				databaseService.aggregationSort({
					createdAt: -1,
				}),
				databaseService.aggregationGroup({
					_id: 1,
					totalTradeVolume: { $sum: '$tradeVolume' },
				}),
			]
		)[0]
	)
	query.push(
		databaseService.aggregationLookup('token_prices', 'ticker', 'ticker', 'graphTokenPrices', [
			databaseService.aggregationMatch({
				createdAt: { $gte: oneMonthAgo },
			}),
			databaseService.aggregationGroup({
				_id: {
					date: {
						$toLong: {
							$subtract: [
								{ $toLong: '$createdAt' },
								{
									$mod: [{ $toLong: '$createdAt' }, 24 * 60 * 60 * 1000],
								},
							],
						},
					},
				},
				price: { $last: '$price' },
			}),
			databaseService.aggregationProject({
				_id: 0,
				date: {
					$dateToString: { format: '%Y-%m-%d', date: { $toDate: '$_id.date' } },
				},
				price: 1,
			}),
			databaseService.aggregationSort({
				date: 1,
			}),
		])[0]
	)

	// Add Field
	query.push(
		databaseService.aggregationAddFields({
			lastOneHourPrice: {
				$arrayElemAt: ['$oneHourTokenPrices.price', -1],
			},
			lastOneDayPrice: {
				$arrayElemAt: ['$oneDayTokenPrices.price', -1],
			},
		})
	)
	query.push(
		databaseService.aggregationAddFields({
			totalVolume: {
				$ifNull: [{ $arrayElemAt: ['$liquidityTransactions.totalTradeVolume', 0] }, 0],
			},
		})
	)

	// Calculate percentage change
	query.push(
		databaseService.aggregationAddFields({
			oneHourPriceChangePercentage: {
				$multiply: [
					{
						$divide: [
							{ $subtract: ['$price', '$lastOneHourPrice'] },
							'$lastOneHourPrice',
						],
					},
					100,
				],
			},
			oneDayPriceChangePercentage: {
				$multiply: [
					{
						$divide: [
							{ $subtract: ['$price', '$lastOneDayPrice'] },
							'$lastOneDayPrice',
						],
					},
					100,
				],
			},
			fdv: { $multiply: ['$price', '$totalSupply'] },
		})
	)

	if (type) {
		if (type === 'gainer') {
			query.push(
				databaseService.aggregationMatch({
					oneDayPriceChangePercentage: { $gt: 0 },
				})
			)
		} else if (type === 'looser') {
			query.push(
				databaseService.aggregationMatch({
					oneDayPriceChangePercentage: { $lt: 0 },
				})
			)
		}
	}

	query.push(
		databaseService.aggregationMatch({
			$expr: {
				$or: [
					{ $gt: [{ $size: '$token1Pools' }, 0] },
					{ $gt: [{ $size: '$token2Pools' }, 0] },
				],
			},
		})
	)

	// Search
	if (search) {
		const searchText = search.toString()
		query.push(databaseService.aggregationSearch(['name', 'ticker'], searchText))
	}

	// Sorting
	let sortObj: any = { [sortFieldsOfGetTokens.object[sortFieldsOfGetTokens.key[0]]]: -1 }
	if (type === 'gainer') {
		sortObj = { oneDayPriceChangePercentage: -1 }
	} else if (type === 'looser') {
		sortObj = { oneDayPriceChangePercentage: 1 }
	}

	// Pagination setup
	const [_startIndex, _itemsPerPage] = [+startIndex, +itemsPerPage]

	// Projection
	const projection = {
		ticker: 1,
		img: 1,
		name: 1,
		decimals: 1,
		createdAt: 1,
		last_updated_at: 1,
		price: 1,
		lastOneHourPrice: 1,
		lastOneDayPrice: 1,
		oneHourPriceChangePercentage: 1,
		oneDayPriceChangePercentage: 1,
		totalVolume: 1,
		fdv: 1,
		graphTokenPrices: 1,
	}

	const inputs: AggregationPagination = {
		_itemsPerPage,
		_startIndex,
		query,
		sortObj,
		projection,
	}
	const data = await databaseService.aggregationPagination(inputs, App.Models.Token)

	return res.success({
		...data,
	})
}
