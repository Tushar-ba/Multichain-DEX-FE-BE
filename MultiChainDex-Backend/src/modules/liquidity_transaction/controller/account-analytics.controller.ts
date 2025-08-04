import { Request, Response } from 'express'
import databaseService from '@helpers/database-factory.helper'
import { liquidityContract } from '@core/web3.helper'

export default async function AccountAnalytics(req: Request, res: Response) {
	try {
		const { timePeriod } = req.query
		const filterObj: any = {
			accountWalletPublicAddress: databaseService.exactCaseInsensitiveSearchObj(
				req.user?.walletAddress
			),
		}
		const analyticsData: any = {
			totalNumberOfSwaps: 0,
			totalSwapValue: 0,
			totalFeePaid: 0,
			numberOfPoolsPositioned: 0,
			walletTotalValueLocked: 0,
			totalNumberOfTransactions: 0,
		}
		// Apply time period filter if specified
		if (timePeriod) {
			switch (timePeriod) {
				case '1d': {
					const oneDayAgo = new Date()
					oneDayAgo.setDate(oneDayAgo.getDate() - 1)
					filterObj.createdAt = { $gte: oneDayAgo }
					break
				}
				case '1w': {
					const oneWeekAgo = new Date()
					oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
					filterObj.createdAt = { $gte: oneWeekAgo }
					break
				}
				case '1m': {
					const oneMonthAgo = new Date()
					oneMonthAgo.setDate(oneMonthAgo.getDate() - 30)
					filterObj.createdAt = { $gte: oneMonthAgo }
					break
				}
				case '1y': {
					const oneYearAgo = new Date()
					oneYearAgo.setDate(oneYearAgo.getDate() - 365)
					filterObj.createdAt = { $gte: oneYearAgo }
					break
				}
				default:
					break
			}
		}

		const swapCount = await App.Models.Liquidity.countDocuments({
			...filterObj,
			type: 'Swap',
		})
		analyticsData.totalNumberOfSwaps = swapCount

		const swapVolumeQuery = []
		swapVolumeQuery.push(databaseService.aggregationMatch({ ...filterObj, type: 'Swap' }))
		swapVolumeQuery.push(
			databaseService.aggregationGroup({ _id: null, totalVolume: { $sum: '$tradeVolume' } })
		)
		swapVolumeQuery.push(
			databaseService.aggregationAddFields({
				totalFeePaid: {
					$multiply: ['$totalVolume', 0.003],
				},
			})
		)
		const swapVolume = await App.Models.Liquidity.aggregate(swapVolumeQuery)
		if (swapVolume && swapVolume.length) {
			analyticsData.totalSwapValue = swapVolume[0].totalVolume
			analyticsData.totalFeePaid = swapVolume[0].totalFeePaid
		}

		const poolCountQuery = []
		poolCountQuery.push(databaseService.aggregationMatch({ ...filterObj, type: 'Add' }))
		poolCountQuery.push(
			databaseService.aggregationGroup({
				_id: '$pool_id',
				poolCount: { $sum: 1 },
			})
		)
		const poolCountResp = await App.Models.Liquidity.aggregate(poolCountQuery)
		if (poolCountResp && poolCountResp.length) {
			analyticsData.numberOfPoolsPositioned = Number(poolCountResp.length)
		}

		// Wallet TVL
		if (poolCountResp && poolCountResp.length) {
			let walletPoolValue = 0
			for (let i = 0; i < poolCountResp.length; i++) {
				const pool = poolCountResp[i]
				const latestTransaction = await App.Models.Liquidity.findOne({
					type: { $in: ['Add', 'Remove'] },
					pool_id: pool._id,
					accountWalletPublicAddress: databaseService.exactCaseInsensitiveSearchObj(
						req.user?.walletAddress
					),
				})
					.populate('pool_id')
					.sort({ createdAt: -1 })
				if (latestTransaction) {
					if (
						latestTransaction.latestReserve1 &&
						latestTransaction.latestReserve2 &&
						latestTransaction.priceToken1 &&
						latestTransaction.priceToken2
					) {
						const latestReserve1 = Number(latestTransaction.latestReserve1)
						const latestReserve2 = Number(latestTransaction.latestReserve2)
						const priceToken1 = Number(latestTransaction.priceToken1)
						const priceToken2 = Number(latestTransaction.priceToken2)

						const balanceOf = await liquidityContract.getPoolBalance(
							latestTransaction.pool_id.pairContract,
							req.user?.walletAddress
						)
						const totalSupply = await liquidityContract.getTotalSupply(
							latestTransaction.pool_id.pairContract
						)

						walletPoolValue +=
							(Number(balanceOf) / Number(totalSupply)) *
								Number(latestReserve1) *
								Number(priceToken1) +
							(Number(balanceOf) / Number(totalSupply)) *
								Number(latestReserve2) *
								Number(priceToken2)
					}
				}
			}
			analyticsData.walletTotalValueLocked = walletPoolValue
		}

		// Total transactions
		const transactionCount = await App.Models.Liquidity.countDocuments({
			...filterObj,
		})
		analyticsData.totalNumberOfTransactions = transactionCount

		return res.success({
			data: analyticsData,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
