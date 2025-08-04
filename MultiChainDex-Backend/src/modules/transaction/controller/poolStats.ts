import { Request, Response } from 'express'
import { Types } from 'mongoose'
import { formatUnits } from 'ethers'
import { liquidityContract } from '@core/web3.helper'

export default async function PoolStats(req: Request, res: Response) {
    try {
        const { poolId } = req.params
        const poolObjectId = new Types.ObjectId(poolId)
        const currentDate = new Date()
        const last24Hours = new Date(currentDate.getTime() - 24 * 60 * 60 * 1000)
        const oneDayAgo = new Date(currentDate.setHours(0, 0, 0, 0))
        const yesterdayStart = new Date(oneDayAgo)
        yesterdayStart.setDate(yesterdayStart.getDate() - 1)

        const [tvlData, yesterdayTvlData, poolData] = await Promise.all([
            App.Models.Liquidity.aggregate([
                { $match: { pool_id: poolObjectId, type: { $in: ['Add', 'Remove'] } } },
                { $sort: { createdAt: -1 } },
                { $group: { _id: '$pool_id', latestReserve1: { $first: '$latestReserve1' }, latestReserve2: { $first: '$latestReserve2' }, latestPrice1: { $first: '$priceToken1' }, latestPrice2: { $first: '$priceToken2' } } }
            ]),
            App.Models.Liquidity.aggregate([
                { $match: { pool_id: poolObjectId, type: { $in: ['Add', 'Remove'] }, createdAt: { $gte: yesterdayStart, $lt: oneDayAgo } } },
                { $sort: { createdAt: -1 } },
                { $group: { _id: '$pool_id', yesterdayTVL: { $first: { $add: [{ $multiply: ['$latestReserve1', '$priceToken1'] }, { $multiply: ['$latestReserve2', '$priceToken2'] }] } } } }
            ]),
            App.Models.Liquidity.aggregate([
                { $match: { pool_id: poolObjectId } },
                { $lookup: { from: 'tokens', localField: 'token1', foreignField: '_id', as: 'token1' } },
                { $unwind: '$token1' },
                { $lookup: { from: 'tokens', localField: 'token2', foreignField: '_id', as: 'token2' } },
                { $unwind: '$token2' },
                { $lookup: { from: 'pools', localField: 'pool_id', foreignField: '_id', as: 'pool' } },
                { $unwind: { path: '$pool', preserveNullAndEmptyArrays: true } },
                { $group: {
                    _id: '$pool_id',
                    poolName: { $first: '$pool.poolName' },
                    token1: { $first: '$token1' },
                    token2: { $first: '$token2' },
                    pairContract: { $first: '$pool.pairContract' },
                    volume24h: { $sum: { $cond: [{ $and: [{ $gte: ['$createdAt', last24Hours] }, { $eq: ['$type', 'Swap'] }] }, '$tradeVolume', 0] } },
                    volumeYesterday: { $sum: { $cond: [{ $and: [{ $gte: ['$createdAt', yesterdayStart] }, { $lt: ['$createdAt', oneDayAgo] }, { $eq: ['$type', 'Swap'] }] }, '$tradeVolume', 0] } },
                    transactions24h: { $sum: { $cond: [{ $gte: ['$createdAt', last24Hours] }, 1, 0] } },
                    transactionsYesterDay: { $sum: { $cond: [{ $and: [{ $gte: ['$createdAt', yesterdayStart] }, { $lt: ['$createdAt', oneDayAgo] }] }, 1, 0] } },
                    allTransactions: { $sum: 1 }
                } }
            ])
        ])

        const combinedData = {
            ...poolData[0],
            totalTvl: (tvlData[0].latestReserve1 * tvlData[0].latestPrice1) + (tvlData[0].latestReserve2 * tvlData[0].latestPrice2),
            yesterdayTVL: yesterdayTvlData[0]?.yesterdayTVL || 0,
            fees24h: poolData[0].volume24h * 0.003,
            feesYesterday: poolData[0].volumeYesterday * 0.003
        }

        const pool = poolData[0]
        const tokenZeroAddress = await liquidityContract.getTokenZero(pool.pairContract)
        const resData = await liquidityContract.getReserves(pool.pairContract)
        const totalAmountToken1 = tokenZeroAddress === pool.token1.address ? Number(formatUnits(resData[0], 18)) : Number(formatUnits(resData[1], 18))
        const totalAmountToken2 = tokenZeroAddress === pool.token1.address ? Number(formatUnits(resData[1], 18)) : Number(formatUnits(resData[0], 18))

        return res.success({
            message: 'Pool details retrieved successfully',
            data: { totalAmountToken1, totalAmountToken2, ...combinedData },
        })
    } catch (err) {
        return res.badRequest({ err })
    }
}
