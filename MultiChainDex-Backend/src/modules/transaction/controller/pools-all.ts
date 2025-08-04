import { Request, Response } from 'express'
import { Types } from 'mongoose'

export default async function GetAllPools(req: Request, res: Response) {
	try {
		const { timePeriod, sort, search } = req.query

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
		const searchStr = search && search.toString() !== '' ? search : ''
	

		// if (searchStr !== '') {
		// 	filter = {
		// 		...filter,

		// 	}
		// }
		const currentDate = new Date()
		const oneDayAgo = new Date(new Date().setDate(currentDate.getDate() - 1))
		// const oneWeekAgo = new Date(new Date().setDate(currentDate.getDate() - 7))

		const metrics = await App.Models.Liquidity.aggregate([
			
			{
				$lookup: {
					from: 'tokens',
					localField: 'token1',
					foreignField: '_id',
					as: 'token1',
				},
			},
			{ $unwind: { path: '$token1', preserveNullAndEmptyArrays: true } },
			{
				$lookup: {
					from: 'tokens',
					localField: 'token2',
					foreignField: '_id',
					as: 'token2',
				},
			},
			{ $unwind: { path: '$token2', preserveNullAndEmptyArrays: true } },
			{
				$lookup: {
					from: 'pools',
					localField: 'pool_id',
					foreignField: '_id',
					as: 'pool',
				},
			},
			{ $unwind: { path: '$pool', preserveNullAndEmptyArrays: true } },

			{
				$match: {
					...(searchStr !== ''
						? {
								$or: [
									{ 'token1.name': { $regex: searchStr, $options: 'i' } },
									{ 'token2.name': { $regex: searchStr, $options: 'i' } },
									{ 'pool.poolName': { $regex: searchStr, $options: 'i' } },
								],
						  }
						: {}),
				},
			},
			{
				$group: {
					_id: '$pool_id',
					poolName: { $first: '$pool.poolName' },
					token1: { $first: '$token1' },
					token2: { $first: '$token2' },
					totalTVL: {$first: '$pool.tvl'},
					volume24h: {$first : '$pool.volume_24h'},
					volume1w: {$first : '$pool.volume_1w'},
					apr: {$first : '$pool.apr'},
					transactions24h: {
						$sum: {
							$cond: [{ $gte: ['$createdAt', oneDayAgo] }, 1, 0],
						},
					},
					allTransactions: { $sum: 1 },
				},
			},

			{
				$project: {
					_id: 1,
					poolName: 1,
					totalTVL: 1,
					volume24h: 1,
					volume1w: 1,
					transactions24h: 1,
					allTransactions: 1,
					token1: 1,
					token2: 1,
					apr: 1,
				},
			},
			{
				$match: {
					_id: { $ne: null },
				},
			},
			// Sort by total TVL descending (optional)
			{ $sort: sortObj },
		])

		return res.success({
			message: 'Pool metrics retrieved successfully',
			data: metrics,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
