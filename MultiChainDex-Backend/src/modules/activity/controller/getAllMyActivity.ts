import databaseService from '@helpers/database-factory.helper'
import { Request, Response } from 'express'

export default async function GetAllMyActivity(req: Request, res: Response) {
	try {
		const tokens = await App.Models.Activity.find({
			accountWalletPublicAddress: databaseService.exactCaseInsensitiveSearchObj(
				req.user.walletAddress
			),
		})
			.populate('pool_id')
			.populate('token1')
			.populate('token2')
			.sort({ createdAt: -1 })

		return res.success({
			message: 'activity retrieved successfully',
			data: tokens,
		})
	} catch (err) {
		return res.badRequest({ err })
	}
}
