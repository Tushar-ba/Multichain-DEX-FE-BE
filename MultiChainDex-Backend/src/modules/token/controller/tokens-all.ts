import { Request, Response } from 'express'

export default async function TokensAll(req: Request, res: Response) {
	try {
		const { timePeriod, sortBy, search } = req.query
		let filter: any = {}
		if (timePeriod) {
			switch (timePeriod) {
				case '1m': {
					const oneMonthAgo = new Date()
					oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)
					filter.createdAt = { $gte: oneMonthAgo }
					break
				}
				case '3m': {
					const oneMonthAgo = new Date()
					oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 3)
					filter.createdAt = { $gte: oneMonthAgo }
					break
				}
				default:
					break
			}
		}
		const sortByStr = sortBy && sortBy.toString() !== '' ? sortBy : 'gainers'
		const searchStr = search && search.toString() !== '' ? search : ''

		if (searchStr !== '') {
			filter = {
				...filter,
				$or: [
					{ ticker: { $regex: searchStr, $options: 'i' } },
					{ name: { $regex: searchStr, $options: 'i' } },
				],
			}
		}
		let sortData: any = { $sort: { ticker: 1, createdAt: -1 } }
		if (sortByStr) {
			switch (sortBy) {
				case 'volume': {
					break
				}
				case 'losers': {
					sortData = { $sort: { createdAt: -1, price: 1 } }

					break
				}
				default: {
					sortData = { $sort: { createdAt: -1, price: -1 } }

					break
				}
			}
		}
		const result = await App.Models.TokenPrice.aggregate([
			{
				$match: filter,
			},
			{ ...sortData },
			{
				$project: {
					ticker: 1,
					img: 1,
					name: 1,
					address: 1,
					decimals: 1,
					isUnRegistered: 1,
					tickerId: 1,
					price: 1,
					createdAt: 1,
				},
			},
			{
				$group: {
					_id: '$ticker',
					img: { $first: '$img' },
					name: { $first: '$name' },
					address: { $first: '$address' },
					decimals: { $first: '$decimals' },

					isUnRegistered: { $first: '$isUnRegistered' },
					tickerId: { $first: '$tickerId' },
					latestPrice: { $last: '$price' },
					latestCreatedAt: { $last: '$createdAt' },
					allData: { $push: '$$ROOT' },
					allPrices: { $push: { createdAt: '$createdAt', price: '$price' } },
				},
			},
			{
				$addFields: {
					chartData: {
						$map: {
							input: '$allPrices',
							as: 'priceRecord',
							in: {
								x: '$$priceRecord.createdAt', // X-axis: timestamp
								y: '$$priceRecord.price', // Y-axis: price
							},
						},
					},
				},
			},
			{
				$addFields: {
					oneHourOldPrice: {
						$arrayElemAt: [
							{
								$filter: {
									input: '$allData',
									cond: {
										$gte: [
											'$$this.createdAt',
											{ $subtract: [new Date(), 60 * 60 * 1000] },
										],
									},
								},
							},
							0,
						],
					},
					twentyFourHourOldPrice: {
						$arrayElemAt: [
							{
								$filter: {
									input: '$allData',
									cond: {
										$gte: [
											'$$this.createdAt',
											{ $subtract: [new Date(), 24 * 60 * 60 * 1000] }, // 24 hours ago
										],
									},
								},
							},
							0,
						],
					},
				},
			},
			{
				$addFields: {
					priceChange1h: {
						$cond: {
							if: { $gt: ['$oneHourOldPrice', 0] },
							then: {
								$multiply: [
									{
										$divide: [
											{
												$subtract: [
													'$latestPrice',
													'$oneHourOldPrice.price',
												],
											},
											'$oneHourOldPrice.price',
										],
									},
									100,
								],
							},
							else: null,
						},
					},
					priceChange24h: {
						$cond: {
							if: { $gt: ['$twentyFourHourOldPrice', 0] },
							then: {
								$multiply: [
									{
										$divide: [
											{
												$subtract: [
													'$latestPrice',
													'$twentyFourHourOldPrice.price',
												],
											},
											'$twentyFourHourOldPrice.price',
										],
									},
									100,
								],
							},
							else: null,
						},
					},
				},
			},
			{
				$project: {
					_id: 0,
					ticker: '$_id',
					img: 1,
					name: 1,
					address: 1,
					decimals: 1,
					isUnRegistered: 1,
					tickerId: 1,
					latestPrice: 1,
					priceChange1h: 1,
					priceChange24h: 1,
					chartData: 1,
				},
			},
		])

		const txnVolume = await App.Models.Liquidity.aggregate([
			{
				$match: {
					$or: [{ type: 'Swap' }, { type: 'Add' }],
				},
			},
			{
				$lookup: {
					from: 'tokens',
					localField: 'token1',
					foreignField: '_id',
					as: 'token1Details',
				},
			},
			{
				$unwind: '$token1Details',
			},

			{
				$group: {
					_id: '$token1',
					totalVolume: { $sum: '$amountToken1' },
					token1Details: { $first: '$token1Details' },
					
				},
			},
			{
				$addFields: {
				  fdv: {
					$multiply: ['$totalVolume', '$token1Details.price'],
				  },
				},
			  },
			{
				$project: {
					_id: 0,
					token1: '$_id',
					totalVolume: 1,
					token1Details: 1,
					fdv:1
				},
			},
		])

		let combinedData = result.map((token) => {
			const txnData = txnVolume.find(
				(txn) => txn.token1Details.ticker.toString() === token.ticker.toString()
			)
			return {
				...token,
				txnVolume: txnData ? txnData.totalVolume : 0, 
				fdv:txnData ? txnData.fdv : 0
			}
		})
		if (sortByStr === 'volume') {
			combinedData = combinedData.sort((a, b) => b.txnVolume - a.txnVolume)
		}
		
		return res.success({
			message: 'Token fetched successfully',
			data: combinedData,
		})
	} catch (error) {
		console.error('Error fetching token summary:', error)
		return res.internalServerError({ error })
	}
}
