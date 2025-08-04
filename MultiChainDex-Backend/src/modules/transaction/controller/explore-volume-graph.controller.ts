import { Request, Response } from 'express'
import databaseService from '@helpers/database-factory.helper'

export default async function exploreVolumeGraph(req: Request, res: Response) {
	try {
		let { timePeriod } = req.query
		const filterObj: any = {}
		let interval = 0

		if (!timePeriod) {
			timePeriod = 'd'
		}
		// Apply time period filter if specified
		if (timePeriod) {
			switch (timePeriod) {
				case 'd': {
					const oneDayAgo = new Date()
					oneDayAgo.setDate(oneDayAgo.getDate() - 30)
					filterObj.createdAt = { $gte: oneDayAgo }
					interval = 24 * 60 * 60 * 1000
					break
				}
				case 'w': {
					const oneWeekAgo = new Date()
					oneWeekAgo.setDate(oneWeekAgo.getDate() - 30 * 7)
					filterObj.createdAt = { $gte: oneWeekAgo }
					interval = 7 * 24 * 60 * 60 * 1000
					break
				}
				case 'm': {
					const oneMonthAgo = new Date()
					oneMonthAgo.setMonth(oneMonthAgo.getDate() - 30 * 30)
					filterObj.createdAt = { $gte: oneMonthAgo }
					interval = 30 * 24 * 60 * 60 * 1000
					break
				}
				default:
					break
			}
		}
		filterObj.type = { $in: ['Swap'] }

		const query = []
		// Match only "Swap" transaction types
		query.push(databaseService.aggregationMatch(filterObj))

		// Group by pool_id and daily interval
		query.push(
			databaseService.aggregationGroup({
				_id: {
					date: {
						$toLong: {
							$subtract: [
								{ $toLong: '$createdAt' },
								{
									$mod: [{ $toLong: '$createdAt' }, interval],
								},
							],
						},
					},
					pool_id: '$pool_id',
				},
				id: { $last: '$_id' },
				tradeVolume: { $sum: '$tradeVolume' },
			})
		)

		// Group by date to calculate sum of poolValue
		query.push(
			databaseService.aggregationGroup({
				_id: {
					$dateToString: { format: '%Y-%m-%d', date: { $toDate: '$_id.date' } },
				},
				totalTradeVolume: { $sum: '$tradeVolume' }, // Sum of all poolValues for the date
			})
		)

		// Project the final output
		query.push(
			databaseService.aggregationProject({
				id: 1,
				date: '$_id',
				totalTradeVolume: 1,
			})
		)

		// Sort by date
		query.push(
			databaseService.aggregationSort({
				date: 1,
			})
		)

		// Execute the aggregation
		const poolData = await App.Models.Liquidity.aggregate(query)

		return res.success({
			message: `Volume graph retrieved successfully`,
			data: poolData,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
