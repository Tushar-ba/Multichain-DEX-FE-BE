import { Request, Response } from 'express'
import requestValidator from '@helpers/request-validator.helper'
import { CreateTokenDTO } from '../dto'

export default async function CreateToken(req: Request, res: Response) {
	// Validate request body
	const error = await requestValidator(CreateTokenDTO, req.body)
	if (error) {
		return res.unprocessableEntity({ message: error })
	}

	// Destructure data from request body
	const { ticker, img, name, address, decimals } = req.body

	// Create a new pool record
	try {
		const token = await App.Models.Token.create({
			ticker,
			img,
			name,
			address,
			decimals,
		})

		return res.success({
			message: 'Token created successfully',
			data: token,
		})
	} catch (err) {
		console.log(JSON.stringify(err))
		return res.badRequest({ err })
	}
}
