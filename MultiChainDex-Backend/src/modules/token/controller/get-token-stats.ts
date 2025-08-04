import { liquidityContract } from '@core/web3.helper'
import { Request, Response } from 'express'

export default async function TokenKeyStats(req: Request, res: Response) {
  try {
    const { ticker } = req.params
    const currentDate = new Date()
    const oneDayAgo = new Date(currentDate.getTime() - 24 * 60 * 60 * 1000)

    const token = await App.Models.Token.findOne({ ticker })
    if (!token) {
      return res.notFound({ message: 'Token not found' })
    }

    const pools = await App.Models.Pool.find({
      $or: [{ token1: token._id }, { token2: token._id }],
    }).select('_id')

    const poolIds = pools.map((pool) => pool._id)
    const tvlResult = await App.Models.Liquidity.aggregate([
      {
        $match: {
          pool_id: { $in: poolIds },
          type: { $in: ['Add', 'Remove'] },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$pool_id',
          latestReserve1: { $first: '$latestReserve1' },
          latestReserve2: { $first: '$latestReserve2' },
          priceToken1: { $first: '$priceToken1' },
          priceToken2: { $first: '$priceToken2' },
        },
      },
      {
        $group: {
          _id: null,
          totalTvl: {
            $sum: {
              $add: [
                { $multiply: ['$latestReserve1', '$priceToken1'] },
                { $multiply: ['$latestReserve2', '$priceToken2'] },
              ],
            },
          },
        },
      },
    ])
    const tvl = tvlResult[0]?.totalTvl || 0

    const priceStats = await App.Models.TokenPrice.aggregate([
      {
        $match: { ticker },
      },
      {
        $facet: {
        //   recentTVL: [
        //     { $sort: { createdAt: -1 } },
        //     { $limit: 1 },
        //     { $project: { tvl: 1, _id: 0 } },
        //   ],
          athPrice: [
            { $group: { _id: null, maxPrice: { $max: '$price' } } },
            { $project: { _id: 0, maxPrice: 1 } },
          ],
        },
      },
      {
        $project: {
        //   tvl: { $arrayElemAt: ['$recentTVL.tvl', 0] },
          allTimeHigh: { $arrayElemAt: ['$athPrice.maxPrice', 0] },
        },
      },
    ])
    const allTimeHigh = priceStats[0]?.allTimeHigh || 0

    const volumeData = await App.Models.Liquidity.aggregate([
      {
        $match: {
          type: 'Swap',
          createdAt: { $gte: oneDayAgo },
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
      { $unwind: '$token1Details' },
      {
        $match: { 'token1Details.ticker': ticker },
      },
      {
        $group: {
          _id: null,
          volume24h: {
            $sum: {
              $multiply: ['$amountToken1', '$token1Details.price'],
            },
          },
        },
      },
    ])
    const volume24h = volumeData[0]?.volume24h || 0

    const totalSupply = await liquidityContract.getTotalSupply(token.address)
    const fdv = (Number(totalSupply) || 0) * (Number(token.price) || 0)

    return res.success({
      message: 'Token stats fetched successfully',
      data: {
        fdv,
        volume24h,
        totalSupply,
        price: token.price,
        tvl,
        allTimeHigh,
      },
    })
  } catch (error) {
    Logger.error('Error fetching token summary:', error)
    return res.internalServerError({ error })
  }
}
