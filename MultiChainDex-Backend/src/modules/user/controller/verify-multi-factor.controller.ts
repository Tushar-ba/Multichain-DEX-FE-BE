import '@core/declarations'
import { Request, Response } from 'express'
import speakeasy from 'speakeasy'
import requestValidator from '@helpers/request-validator.helper'
import { VerifyMultiFactorDTO } from '../dto'
import jwt from '@helpers/jwt'
import databaseService from '@helpers/database-factory.helper'

export default async function VerifyMultiFactor(req: Request, res: Response) {
	const error = await requestValidator(VerifyMultiFactorDTO, req.body)
	if (error) {
		return res.unprocessableEntity({ message: error })
	}

	const { otp, walletAddress } = req.body

	const user = await App.Models.User.findOne({
		walletAddress: databaseService.exactCaseInsensitiveSearchObj(walletAddress.toString()),
	})
	if (!user)
		return res.badRequest({
			message: 'User not found.',
		})

	const userSecret = user.multiFactor?.googleAuthenticator?.secretKey
	if (!userSecret) {
		Logger.error('user multi factor secret is not found for user')
		return res.internalServerError()
	}
	const verified = speakeasy.totp.verifyDelta({
		secret: userSecret,
		encoding: 'base32',
		token: otp,
	})
	if (!verified) {
		return res.badRequest({
			message: 'OTP is invalid',
		})
	}

	const token = await jwt.GenerateToken({
		_id: user._id.toString(),
	})
	return res.success({
		data: { token, ...user._doc },
	})
}
