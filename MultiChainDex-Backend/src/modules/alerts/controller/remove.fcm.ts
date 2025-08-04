import { Request, Response } from 'express'
import { deleteFcm } from '../services'
import databaseService from '@helpers/database-factory.helper'

export const removeFcm = async (req: Request, res: Response) => {
	try {
		const { walletAddress, deviceId, os } = req.body

		if (!walletAddress || !deviceId || !os) {
			return res.badRequest({ err: 'Invalid input data' })
		}

		const query = {
			walletAddress: databaseService.exactCaseInsensitiveSearchObj(walletAddress),
			deviceId,
			os,
		}

		await deleteFcm(query)
		return res.success({ msg: `FCM tokens removed successfully for device Id: ${deviceId}` })
	} catch (err) {
		Logger.error(err.message)
		return res.internalServerError({ err: err.message })
	}
}
