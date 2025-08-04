import { Request, Response } from 'express'


export default async function exploreGraph(req: Request, res: Response) {
	try {
		

		const { timePeriod, type } = req.query // 'TVL' or 'volume'
		const selectedType = type?.toString() || 'volume'
		const filterObj: any = {}

		// Apply time period filter if specified
		if (timePeriod) {
			switch (timePeriod) {
				case 'd': {
					const oneDayAgo = new Date()
					oneDayAgo.setDate(oneDayAgo.getDate() - 1)
					filterObj.createdAt = { $gte: oneDayAgo }
					break
				}
				case 'w': {
					const oneWeekAgo = new Date()
					oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
					filterObj.createdAt = { $gte: oneWeekAgo }
					break
				}
				case 'm': {
					const oneMonthAgo = new Date()
					oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)
					filterObj.createdAt = { $gte: oneMonthAgo }
					break
				}
				default:
					break
			}
		}

		if (selectedType === 'TVL') {
			filterObj.type = 'Add'
		} else {
			filterObj.type = { $in: ['Add', 'Swap'] } 
		}

		// Aggregation pipeline
		const poolData = await App.Models.Liquidity.aggregate([
			{
				$match: filterObj,
			},
			{
				$lookup: {
					from: 'tokens',
					localField: 'token1',
					foreignField: '_id',
					as: 'token1',
				},
			},
			{ $unwind: '$token1' },
			{
				$lookup: {
					from: 'tokens',
					localField: 'token2',
					foreignField: '_id',
					as: 'token2',
				},
			},
			{ $unwind: '$token2' },
			{
				$project: {
					x: '$createdAt',
					y: {
						$cond: {
							if: { $eq: [selectedType, 'volume'] },
							then: {
								$add: [
									{ $multiply: ['$amountToken1', '$token1.price'] },
									{ $multiply: ['$amountToken2', '$token2.price'] },
								],
							},
							else: {
								$add: [
									{ $multiply: ['$amountToken1', '$token1.price'] },
									{ $multiply: ['$amountToken2', '$token2.price'] },
								],
							},
						},
					},
				},
			},
			{ $sort: { x: 1 } },
		])

		return res.success({
			message: `${selectedType} graph retrieved successfully`,
			data: poolData,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
