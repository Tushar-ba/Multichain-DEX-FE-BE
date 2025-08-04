import { Request, Response } from 'express'
import { Types } from 'mongoose'

export default async function viewPool(req: Request, res: Response) {
	try {
		const { poolId } = req.params
		const { filter,timePeriod } = req.query // 'price', 'volume', or 'TVL'
		const strFilter = filter && filter.toString() !== '' ? filter.toString() : 'price'
		const filterObj: any = {}
		let interval = 0

		if (timePeriod) {
			let currentDate = new Date()
			switch (timePeriod) {
				case '1d':
					currentDate.setDate(currentDate.getDate() - 1)
					interval = 10 * 60 * 1000 // 10 minutes
					filterObj.createdAt = { $gte: currentDate }
					break
				case '1w':
					currentDate.setDate(currentDate.getDate() - 7)
					interval = 60 * 60 * 1000 // 1 hour
					filterObj.createdAt = { $gte: currentDate }
					break
				case '1m':
					currentDate.setMonth(currentDate.getMonth() - 1)
					interval = 4 * 60 * 60 * 1000 // 4 hours
					filterObj.createdAt = { $gte: currentDate }
					break
				case '6m':
					currentDate.setMonth(currentDate.getMonth() - 6)
					interval = 24 * 60 * 60 * 1000 // 24 hours
					filterObj.createdAt = { $gte: currentDate }
					break
				case 'YTD':
					currentDate = new Date(new Date().getFullYear(), 0, 1)
					currentDate.setUTCHours(0, 0, 0, 0)
					interval = 24 * 60 * 60 * 1000
					filterObj.createdAt = { $gte: currentDate }
					break
				case '1y':
					currentDate.setFullYear(currentDate.getFullYear() - 1)
					interval = 24 * 60 * 60 * 1000 // 24 hours
					filterObj.createdAt = { $gte: currentDate }
					break
				case '5y':
					currentDate.setFullYear(currentDate.getFullYear() - 5)
					interval = 5 * 24 * 60 * 60 * 1000 // 5 days
					filterObj.createdAt = { $gte: currentDate }
					break
				case 'all':
					interval = 30 * 24 * 60 * 60 * 1000 // 30 days
					break
				default:
					break
			}
		}
		if (!poolId) {
			return res.badRequest({ message: 'Pool ID is required' })
		}

		if (!strFilter || !['price', 'volume', 'TVL'].includes(strFilter)) {
			return res.badRequest({ message: 'Valid filter (price, volume, TVL) is required' })
		}

		const poolObjectId = new Types.ObjectId(poolId)
		
		let poolData: any = []
		if(strFilter === 'volume'){
			poolData = await App.Models.Liquidity.aggregate([
				{
					$match: {
						pool_id: poolObjectId,
						type: 'Swap',
						...(timePeriod !== 'all' ? { createdAt: filterObj.createdAt } : {})
					},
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
					$lookup: {
						from: 'pools',
						localField: 'pool_id',
						foreignField: '_id',
						as: 'pool'
					}
				},
				{ $unwind: '$pool' },
				{
					$group: {
						_id: {
							$toLong: {
								$subtract: [
									{ $toLong: '$createdAt' },
									{ $mod: [{ $toLong: '$createdAt' }, interval] }
								]
							}
						},
						date: { $first: '$createdAt' },
						poolName: { $first: '$pool.poolName' },
						token1: { $first: '$token1' },
						token2: { $first: '$token2' },
						volume: { $sum: '$tradeVolume' },
						apr: { $first: '$pool.apr' }
					}
				},
				{
					$project: {
						x: '$date',
						y: '$volume',
						poolName: 1,
						token1: 1,
						token2: 1,
						apr: 1
					}
				},
				{ $sort: { x: 1 } }
			])
		}else if(strFilter === 'TVL'){
			poolData = await App.Models.Liquidity.aggregate([
				{
					$match: {
						pool_id: poolObjectId,
						type: { $in: ['Add', 'Remove'] },
						...(timePeriod !== 'all' ? { createdAt: filterObj.createdAt } : {})
					},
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
					$lookup: {
						from: 'pools',
						localField: 'pool_id',
						foreignField: '_id',
						as: 'pool'
					}
				},
				{ $unwind: '$pool' },
				{
					$group: {
						_id: {
							$toLong: {
								$subtract: [
									{ $toLong: '$createdAt' },
									{ $mod: [{ $toLong: '$createdAt' }, interval] }
								]
							}
						},
						date: { $last: '$createdAt' },
						poolName: { $last: '$pool.poolName' },
						token1: { $last: '$token1' },
						token2: { $last: '$token2' },
						latestReserve1: { $last: '$latestReserve1' },
						latestReserve2: { $last: '$latestReserve2' },
						priceToken1: { $last: '$priceToken1' },
						priceToken2: { $last: '$priceToken2' },
						apr: { $last: '$pool.apr' }
					},
				},
				{
					$project: {
						x: '$date',
						y: {
							$add: [
								{ $multiply: ['$latestReserve1', '$priceToken1'] },
								{ $multiply: ['$latestReserve2', '$priceToken2'] }
							]
						},
						poolName: 1,
						token1: 1,
						token2: 1,
						apr:1,

					},
				},
				{ $sort: { x: 1 } },
			])
		}else{
			poolData = await App.Models.POOL_PRICE.aggregate([
				{
					$match: {
						pool_id: poolObjectId,
						...(timePeriod !== 'all' ? { createdAt: filterObj.createdAt } : {})
					},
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
					$group: {
						_id: {
							$toLong: {
								$subtract: [
									{ $toLong: '$createdAt' },
									{ $mod: [{ $toLong: '$createdAt' }, interval] }
								]
							}
						},
						date: { $first: '$createdAt' },
						poolName: { $first: '$poolName' },
						token1: { $first: '$token1' },
						token2: { $first: '$token2' },
						exchPrice: { $first: '$exchPrice' },
						apr: { $first: '$apr' }
					}
				},
				{
					$project: {
						x: '$date',
						y: '$exchPrice',
						poolName: 1,
						token1: 1,
						token2: 1,
						apr: 1,

					},
				},
				{ $sort: { x: 1 } },
			])
		}
        
        const groupedPoolData = poolData.reduce((acc, curr) => {
            const pool = acc.find(p => p.poolName === curr.poolName)
            if (pool) {
				if(curr.x &&  curr.y){
					pool.graphData.push({ x: curr.x, y: curr.y })
				}
            } else {
              acc.push({
                poolName: curr.poolName,
                pool:curr.pool,
                token1: curr.token1, 
                token2: curr.token2,
				apr:curr.apr,
                graphData: curr.x &&  curr.y ? [{ x: curr.x, y: curr.y }]:[],
              })
            }
            return acc
          }, [])
		  
		//   groupedPoolData[0].graphData = aggregateDataByFormat(groupedPoolData[0].graphData,timePeriod ? timePeriod.toString():'all')
		// Step 2: Calculate total fees from Swap transactions
		// const swapFees = await App.Models.Liquidity.aggregate([
		// 	{
		// 		$match: {
		// 			pool_id: poolObjectId,
		// 			type: { $in: ['Swap'] },
		// 		},
		// 	},
		// 	{
		// 		$group: {
		// 			_id: null,
		// 			totalFees: {
		// 				$sum: {
		// 					$multiply: [{ $add: ['$amountToken1', '$amountToken2'] }, 0.003], // 0.3% fee
		// 				},
		// 			},
		// 		},
		// 	},
		// ])

		// const totalFees = swapFees.length > 0 ? swapFees[0].totalFees : 0

		// Step 3: Get current TVL (Total Value Locked) in the pool
		// const tvlData = await App.Models.Liquidity.aggregate([
		// 	{
		// 		$match: {
		// 			pool_id: poolObjectId,
		// 			type: { $in: ['Add','Remove'] },
		// 		},
		// 	},
		// 	{
		// 		$lookup: {
		// 			from: 'tokens',
		// 			localField: 'token1',
		// 			foreignField: '_id',
		// 			as: 'token1',
		// 		},
		// 	},
		// 	{ $unwind: '$token1' },
		// 	{
		// 		$lookup: {
		// 			from: 'tokens',
		// 			localField: 'token2',
		// 			foreignField: '_id',
		// 			as: 'token2',
		// 		},
		// 	},
		// 	{ $unwind: '$token2' },
		// 	{
		// 		$group: {
		// 			_id: null,
		// 			totalTVL: {
		// 				$sum: {
		// 					$cond: {
		// 						if: { $eq: ['$type', 'Add'] },
		// 						then: {
		// 							$add: [
		// 								{ $multiply: ['$amountToken1', '$token1.price'] },
		// 								{ $multiply: ['$amountToken2', '$token2.price'] },
		// 							],
		// 						},
		// 						else: {
		// 							$cond: {
		// 								if: { $eq: ['$type', 'Remove'] },
		// 								then: {
		// 									$add: [
		// 										{
		// 											$multiply: [
		// 												'$amountToken1',
		// 												'$token1.price',
		// 												-1,
		// 											],
		// 										},
		// 										{
		// 											$multiply: [
		// 												'$amountToken2',
		// 												'$token2.price',
		// 												-1,
		// 											],
		// 										},
		// 									],
		// 								},
		// 								else: 0,
		// 							},
		// 						},
		// 					},
		// 				},
		// 			},
		// 		},
		// 	},
		// ])

		// const totalTVL = tvlData.length > 0 ? tvlData[0].totalTVL : 0

		// // Step 4: Calculate APR
		// const apr = totalTVL > 0 ? ((totalFees * 365) / totalTVL) * 100 : 0 // Annualized fees divided by TVL

		console.log({poolData})
		
		const oneWeekAgo = new Date()
		oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

		const weeklyVolumeData = await App.Models.Liquidity.aggregate([
			{
				$match: {
					pool_id: poolObjectId,
					type: 'Swap',
					createdAt: { $gte: oneWeekAgo }
				}
			},
			{
				$group: {
					_id: null,
					weeklyVolume: { $sum: '$tradeVolume' }
				}
			}
		])

		const tvlData = await App.Models.Liquidity.aggregate([
			{
				$match: {
					pool_id: poolObjectId,
					type: { $in: ['Add', 'Remove'] }
				}
			},
			{
				$sort: { createdAt: 1 }
			},
			{
				$group: {
					_id: null,
					lastLatestReserve1: { $last: '$latestReserve1' },
					lastLatestReserve2: { $last: '$latestReserve2' },
					lastPriceToken1: { $last: '$priceToken1' },
					lastPriceToken2: { $last: '$priceToken2' }
				}
			},
			{
				$addFields: {
					tvl: {
						$add: [
							{ $multiply: ['$lastLatestReserve1', '$lastPriceToken1'] },
							{ $multiply: ['$lastLatestReserve2', '$lastPriceToken2'] }
						]
					}
				}
			}
		])

		const weeklyVolume = weeklyVolumeData[0]?.weeklyVolume || 0
		const tvl = tvlData[0]?.tvl || 0

		const transactionFee = weeklyVolume * 0.003
		const estimatedAnnualFee = (transactionFee * 365) / 7
		const calculatedApr = tvl > 0 ? (estimatedAnnualFee / tvl) * 100 : 0

		const responseData = async () => {
			if (poolData.length > 0) {
				const graphData = groupedPoolData[0].graphData || [];
				return {
					poolName: groupedPoolData[0].poolName,
					pool: groupedPoolData[0].pool,
					token1: groupedPoolData[0].token1,
					token2: groupedPoolData[0].token2,
					apr: calculatedApr,
					graphData: {
						x: graphData.map(point => point.x),
						y: graphData.map(point => point.y)
					}
				};
			}

			// Fetch pool details if no data found
			const poolDetails = await App.Models.Pool.findOne({ _id: poolObjectId })
				.populate('token1')
				.populate('token2')
				.lean();

			if (!poolDetails) {
				return {
					poolName: null,
					pool: null,
					token1: null,
					token2: null,
					apr: null,
					graphData: {
						x: [],
						y: []
					}
				};
			}

			return {
				poolName: poolDetails.poolName,
				token1: poolDetails.token1,
				token2: poolDetails.token2,
				apr: calculatedApr,
				graphData: {
					x: [],
					y: []
				}
			};
		};

		return res.success({
			message: 'Pool details retrieved successfully',
			data: await responseData()
		})
	} catch (err) {
		console.log(err)
		return res.badRequest({ err })
	}
}
