import databaseService from '@helpers/database-factory.helper'
import { Request, Response } from 'express'

export default async function GetAllUserTransactions(req: Request, res: Response) {
	try {
		const tokens = await App.Models.Liquidity.aggregate([
			{
				$match: {
					accountWalletPublicAddress: databaseService.exactCaseInsensitiveSearchObj(
						req.user?.walletAddress
					),
					type: { $in: ['Add', 'Remove'] }, // Include both 'Add' and 'Remove'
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
					totalAmountToken1: {
						$sum: {
							$cond: {
								if: { $eq: ['$type', 'Add'] },
								then: '$amountToken1',
								else: { $multiply: ['$amountToken1', -1] },
							},
						},
					},
					totalAmountToken2: {
						$sum: {
							$cond: {
								if: { $eq: ['$type', 'Add'] },
								then: '$amountToken2',
								else: { $multiply: ['$amountToken2', -1] },
							},
						},
					},
					amountToken1: { $first: '$amountToken1' },
					amountToken2: { $first: '$amountToken2' },
					token1: { $first: '$token1' },
					token2: { $first: '$token2' },
					type: { $first: '$type' },
					accountWalletPublicAddress: { $first: '$accountWalletPublicAddress' },
				},
			},
		])

		return res.success({
			message: 'liquidity retrieved successfully',
			data: tokens,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
