import '@core/declarations'
import { Request, Response } from 'express'
import speakeasy from 'speakeasy'
import requestValidator from '@helpers/request-validator.helper'
import { MultiFactorDTO } from '../dto'

export default async function DisableMultiFactor(req: Request, res: Response) {
	const error = await requestValidator(MultiFactorDTO, req.body)
	if (error) {
		return res.unprocessableEntity({ message: error })
	}

	const _user = req.user._id
	const { otp } = req.body

	const user = await App.Models.User.findById(_user)
	if (!user)
		return res.badRequest({
			message: 'User not found.',
		})

	if (!user.multiFactor?.isEnable) {
		return res.badRequest({
			message: '2FA is already disabled.',
		})
	}

	const userSecret = user.multiFactor?.googleAuthenticator?.secretKey
	const verified = speakeasy.totp.verify({
		secret: userSecret,
		encoding: 'base32',
		token: otp,
	})
	if (!verified) {
		return res.badRequest({
			message: 'OTP is invalid',
		})
	}

	user.multiFactor.isEnable = false
	user.multiFactor.googleAuthenticator = undefined
	user.multiFactor.recoveryCode = undefined
	await user.save()

	return res.success({
		message: '2FA disabled successfully.',
	})
}
