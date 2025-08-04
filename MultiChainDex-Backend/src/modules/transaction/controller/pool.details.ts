import databaseService from '@helpers/database-factory.helper'
import { Request, Response } from 'express'
import { Types } from 'mongoose'

export default async function GetAllPoolTransactions(req: Request, res: Response) {
	try {
		const { pool_id } = req.params
		const tokens = await App.Models.Liquidity.aggregate([
			{
				$match: {
					pool_id: new Types.ObjectId(pool_id),
					accountWalletPublicAddress: databaseService.exactCaseInsensitiveSearchObj(
						req.user?.walletAddress
					),
					type: {
						$in: ['Add'],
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

		return res.success({
			message: 'liquidity retrieved successfully',
			data: tokens[0],
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
