import { liquidityContract } from '@core/web3.helper'
import databaseService from '@helpers/database-factory.helper'
import { Request, Response } from 'express'

export default async function GetAccountLiquidity(req: Request, res: Response) {
	try {
		const tokens: any = await App.Models.Liquidity.aggregate([
			{
				$match: {
					accountWalletPublicAddress: databaseService.exactCaseInsensitiveSearchObj(
						req.user?.walletAddress
					),
					type: {
						$in: ['Add', 'Remove'],
					},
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
			{
				$unwind: { path: '$token1', preserveNullAndEmptyArrays: true },
			},
			{
				$lookup: {
					from: 'tokens',
					localField: 'token2',
					foreignField: '_id',
					as: 'token2',
				},
			},
			{
				$unwind: { path: '$token2', preserveNullAndEmptyArrays: true },
			},
			{
				$lookup: {
					from: 'pools',
					localField: 'pool_id',
					foreignField: '_id',
					as: 'pool_id',
				},
			},
			{
				$unwind: { path: '$pool_id', preserveNullAndEmptyArrays: true },
			},
			{
				$group: {
					_id: '$pool_id._id',
					pool_id: { $first: '$pool_id' },
					totalAmountToken1: { $sum: '$amountToken1' },
					totalAmountToken2: { $sum: '$amountToken2' },
					amountToken1: { $first: '$amountToken1' },
					amountToken2: { $first: '$amountToken2' },
					token1: { $first: '$token1' },
					token2: { $first: '$token2' },
					type: { $first: '$type' },
					accountWalletPublicAddress: { $first: '$accountWalletPublicAddress' },
				},
			},
		])

		const resultArr = []
		for (const token of tokens) {
			const result = await liquidityContract.getPoolBalance(
				token.pool_id.pairContract,
				req.user.walletAddress
			)
			resultArr.push({
				_id: token.pool_id._id,
				poolName: token.pool_id.poolName,
				totalPool: result,
				token1: token.token1,
				token2: token.token2,
			})
		}

		return res.success({
			message: 'Account liquidity graph retrieved successfully',
			data: resultArr,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
