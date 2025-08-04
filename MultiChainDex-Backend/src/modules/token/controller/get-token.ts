import { Request, Response } from 'express'
import { tokens } from '../../../core/tokens'
export default async function TokenDetailsToDisplay(req: Request, res: Response) {
	try {
		return res.success({
			message: 'Token fetched successfully',
			data: tokens,
		})
	} catch (error) {
		return res.internalServerError({ error })
	}
}
