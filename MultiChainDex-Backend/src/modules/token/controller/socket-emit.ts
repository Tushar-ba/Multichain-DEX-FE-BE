import { liquidityContract } from '@core/web3.helper'
import sendPriceUpdateNotification from '@modules/pricing-sockets/socket-client'
import { Request, Response } from 'express'

export default async function socketEmit(req: Request, res: Response) {
	try {
        await sendPriceUpdateNotification('price')

		return res.success({
			message: 'Token stats fetched successfully',
			data: {},
		})
	} catch (error) {
		console.error('Error fetching token summary:', error)
		return res.internalServerError({ error })
	}
}
