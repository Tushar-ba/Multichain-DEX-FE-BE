import { Request, Response } from 'express'
import databaseService from '@helpers/database-factory.helper'

export default async function exploreTvlGraph(req: Request, res: Response) {
	try {
		const threeYearAgo = new Date()
		threeYearAgo.setDate(threeYearAgo.getDate() - 3 * 365)
		const query = []

		// Match only "Add" and "Remove" transaction types
		query.push(
			databaseService.aggregationMatch({
				createdAt: { $gt: threeYearAgo },
			})
		)

		query.push(
			databaseService.aggregationSort({
				createdAt: 1, // Sort by creation time in ascending order
			})
		)

		// GroupBy
		query.push(
			databaseService.aggregationGroup({
				_id: {
					date: {
						$dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
					},
				},
				lastTvl: { $last: '$tvl' },
			})
		)

		// Project
		query.push(
			databaseService.aggregationProject({
				_id: 0,
				date: '$_id.date',
				totalValueLocked: '$lastTvl',
			})
		)

		query.push(
			databaseService.aggregationSort({
				date: 1,
			})
		)

		const tvlHistories = await App.Models.TvlHistory.aggregate(query)

		return res.success({
			message: 'TVL graph retrieved successfully',
			data: tvlHistories,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
