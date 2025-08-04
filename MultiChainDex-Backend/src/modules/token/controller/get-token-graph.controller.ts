import { Request, Response } from 'express'

export default async function GetTokenGraph(req: Request, res: Response) {
	try {
		const { ticker } = req.params
		const { timePeriod, filter } = req.query

		const strFilter = filter?.toString() || 'price'
		if (!['price', 'volume', 'TVL'].includes(strFilter)) {
			return res.badRequest({ message: 'Valid filters (price, volume, TVL) is required' })
		}
		const filters: any = {
			ticker,
		}
		let interval = 0
		let currentDate = new Date()
			switch (timePeriod) {
				case '1d':
					currentDate.setDate(currentDate.getDate() - 1)
					interval = 10 * 60 * 1000
					break
				case '1w':
					currentDate.setDate(currentDate.getDate() - 7)
					interval = 60 * 60 * 1000
					break
				case '1m':
					currentDate.setMonth(currentDate.getMonth() - 1)
					interval = 4 * 60 * 60 * 1000
					break
				case '6m':
					currentDate.setMonth(currentDate.getMonth() - 6)
					interval = 24 * 60 * 60 * 1000
					break
				case 'YTD':
					currentDate = new Date(new Date().getFullYear(), 0, 1)
					currentDate.setUTCHours(0, 0, 0, 0)
					interval = 24 * 60 * 60 * 1000
					break
				case '1y':
					currentDate.setFullYear(currentDate.getFullYear() - 1)
					interval = 24 * 60 * 60 * 1000
					break
				case '5y':
					currentDate.setFullYear(currentDate.getFullYear() - 5)
					interval = 5 * 24 * 60 * 60 * 1000
					break
				case 'all':
					interval = 30 * 24 * 60 * 60 * 1000
					break
				default:
					break
			}

		filters.createdAt = timePeriod === 'all' ? {} : { $gte: currentDate }

		let result = []
		let data = {}
		if (strFilter === 'price') {
			result = await App.Models.TokenPrice.aggregate([
				{
					$match: {
						ticker,
						...(timePeriod !== 'all' && { createdAt: { $gte: currentDate } })
					}
				},
				{
					$sort: { createdAt: 1 },
				},
				{
					$group: {
						_id: {
							$toLong: {
								$subtract: [
									{ $toLong: '$createdAt' },
									{
										$mod: [{ $toLong: '$createdAt' }, interval],
									},
								],
							},
						},
						date: { $first: '$createdAt' },
						tokenPrice: { $first: '$price' },
					},
				},
				{
					$sort: { date: 1 },
				},
				{
					$project: {
						_id: 0,
						date: 1,
						tokenPrice: 1,
					},
				},
			])
			data = {
				x: result.map((item) => item.date),
				y: result.map((item) => item.tokenPrice),
			}
		} else if (strFilter === 'volume') {
			result = await App.Models.Liquidity.aggregate([
				{
					$match: {
						type: 'Swap',
						...(timePeriod !== 'all' && { createdAt: { $gte: currentDate } })
					},
				},
				{
					$lookup: {
						from: 'tokens', // Join with the tokens collection
						localField: 'token1',
						foreignField: '_id',
						as: 'token1Details',
					},
				},
				{
					$unwind: '$token1Details',
				},
				{
					$match: {
						'token1Details.ticker': ticker,
					},
				},
				{
					$group: {
						_id: {
							$toLong: {
								$subtract: [
									{ $toLong: '$createdAt' },
									{
										$mod: [{ $toLong: '$createdAt' }, interval],
									},
								],
							},
						},
						date: { $first: '$createdAt' },
						tokenVolume: { $sum: '$tradeVolume' },
					},
				},
				{
					$sort: { date: 1 },
				},
				{
					$project: {
						_id: 0,
						date: 1,
						tokenVolume: 1,
					},
				},
			])
			data = {
				x: result.map((item) => item.date),
				y: result.map((item) => item.tokenVolume),
			}
		} else {
			const token = await App.Models.Token.findOne({ ticker }).select('_id')
			if (!token) {
				return res.notFound({ message: 'Token not found' })
			}

			// 1. Find all pools containing the token
			const pools = await App.Models.Pool.find({
				$or: [
					{ token1: token._id },
					{ token2: token._id }
				]
			}).select('_id token1 token2').lean()

			// 2. Get TVL history for these pools
			result = await App.Models.TvlHistory.aggregate([
				{
					$match: {
						...(timePeriod !== 'all' && { createdAt: { $gte: currentDate } })
					}
				},
				{
					$unwind: '$pools'
				},
				{
					$match: {
						'pools._id': { $in: pools.map(pool => pool._id) }
					}
				},
				{
					$lookup: {
						from: 'pools',
						localField: 'pools._id',
						foreignField: '_id',
						as: 'poolInfo'
					}
				},
				{
					$unwind: '$poolInfo'
				},
				{
					$group: {
						_id: {
							date: {
								$toLong: {
									$subtract: [
										{ $toLong: '$createdAt' },
										{ $mod: [{ $toLong: '$createdAt' }, interval] }
									]
								}
							}
						},
						date: { $first: '$createdAt' },
						tvl: {
							$sum: {
								$cond: {
									if: { $eq: ['$poolInfo.token1', token._id] },
									then: { $multiply: ['$pools.latestReserve1', '$pools.priceToken1'] },
									else: { $multiply: ['$pools.latestReserve2', '$pools.priceToken2'] }
								}
							}
						}
					}
				},
				{
					$sort: { date: 1 }
				},
				{
					$project: {
						_id: 0,
						date: 1,
						tokenTvl: '$tvl'
					}
				}
			])

			data = {
				x: result.map((item) => item.date),
				y: result.map((item) => item.tokenTvl),
			}
		}

		return res.success({
			message: 'Token fetched successfully',
			data,
		})
	} catch (error) {
		Logger.error('Error fetching token summary:', error)
		return res.internalServerError({ error })
	}
}
