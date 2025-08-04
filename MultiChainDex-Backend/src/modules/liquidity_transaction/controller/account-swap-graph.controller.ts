import { Request, Response } from 'express'
import { Types } from 'mongoose'
import databaseService from '@helpers/database-factory.helper'

export default async function AccountSwapGraph(req: Request, res: Response) {
	try {
		const { timePeriod } = req.query
		const { pool_id } = req.params
		const pool1Id = Types.ObjectId.createFromHexString(pool_id.toString())
		const filterObj: any = {
			accountWalletPublicAddress: databaseService.exactCaseInsensitiveSearchObj(
				req.user?.walletAddress
			),
			pool_id: pool1Id,
			type: { $in: ['Swap'] },
		}
		let interval = 24 * 60 * 60 * 1000

		const poolDoc = await App.Models.Pool.findById(pool_id).populate([
			{
				path: 'token1',
				select: '_id name ticker address',
			},
			{
				path: 'token2',
				select: '_id name ticker address',
			},
		])

		if (!poolDoc) {
			return res.badRequest({
				err: 'Pool not found.',
			})
		}
		const token1 = Types.ObjectId.createFromHexString(poolDoc.token1._id.toString())
		const token2 = Types.ObjectId.createFromHexString(poolDoc.token2._id.toString())
		const poolNameArr = poolDoc.poolName.split('/')
		const ticker1 = poolNameArr[0]
		const ticker2 = poolNameArr[1]
		const pool2Name = `${ticker2}/${ticker1}`

		const pool2Doc = await App.Models.Pool.findOne({
			poolName: pool2Name,
		})
		if (pool2Doc) {
			const pool2Id = Types.ObjectId.createFromHexString(pool2Doc._id.toString())
			filterObj.pool_id = {
				$in: [pool1Id, pool2Id],
			}
		}

		// Apply time period filter if specified
		if (timePeriod) {
			switch (timePeriod) {
				case 'w': {
					const oneWeekAgo = new Date()
					oneWeekAgo.setDate(oneWeekAgo.getDate() - 30 * 7)
					filterObj.createdAt = { $gte: oneWeekAgo }
					interval = 7 * 24 * 60 * 60 * 1000
					break
				}
				case 'm': {
					const oneMonthAgo = new Date()
					oneMonthAgo.setDate(oneMonthAgo.getDate() - 30 * 30)
					filterObj.createdAt = { $gte: oneMonthAgo }
					interval = 30 * 24 * 60 * 60 * 1000
					break
				}
				case 'y': {
					const oneYearAgo = new Date()
					oneYearAgo.setDate(oneYearAgo.getDate() - 365 * 30)
					filterObj.createdAt = { $gte: oneYearAgo }
					interval = 365 * 24 * 60 * 60 * 1000
					break
				}
				default:
					break
			}
		}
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
				},
				totalAmountToken1: {
					$sum: {
						$cond: {
							if: { $eq: [token1, '$token1'] },
							then: '$amountToken1',
							else: '$amountToken2',
						},
					},
				},
				totalAmountToken2: {
					$sum: {
						$cond: {
							if: { $eq: [token2, '$token2'] },
							then: '$amountToken2',
							else: '$amountToken1',
						},
					},
				},
			})
		)
		query.push(
			databaseService.aggregationAddFields({
				date: {
					$dateToString: { format: '%Y-%m-%d', date: { $toDate: '$_id.date' } },
				},
				token1: poolDoc.token1,
				token2: poolDoc.token2,
			})
		)
		query.push(
			databaseService.aggregationProject({
				date: 1,
				totalAmountToken1: 1,
				totalAmountToken2: 1,
				token1: 1,
				token2: 1,
			})
		)

		query.push(
			databaseService.aggregationSort({
				date: 1,
			})
		)

		// Execute the aggregation
		const swapData = await App.Models.Liquidity.aggregate(query)

		return res.success({
			message: `Volume graph retrieved successfully`,
			data: swapData,
		})
	} catch (err) {
		Logger.error(err)
		return res.badRequest({ err })
	}
}
