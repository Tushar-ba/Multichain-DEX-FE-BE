import '@core/declarations'
import { Request, Response } from 'express'
import requestValidator from '@helpers/request-validator.helper'
import { RecoverMultiFactorDTO } from '../dto'
import jwt from '@helpers/jwt'
import databaseService from '@helpers/database-factory.helper'

export default async function RecoverMultiFactor(req: Request, res: Response) {
	const error = await requestValidator(RecoverMultiFactorDTO, req.body)
	if (error) {
		return res.unprocessableEntity({ message: error })
	}

	const { recoveryCode, walletAddress } = req.body

	const user = await App.Models.User.findOne({
		walletAddress: databaseService.exactCaseInsensitiveSearchObj(walletAddress.toString()),
	})
	if (!user)
		return res.badRequest({
			message: 'User not found.',
		})

	const userRecoveryCode = user.multiFactor?.recoveryCode
	if (userRecoveryCode != recoveryCode) {
		return res.badRequest({
			message: 'Invalid recovery code',
		})
	}

	const token = await jwt.GenerateToken({
		_id: user._id.toString(),
	})

	user.multiFactor.googleAuthenticator = undefined
	user.multiFactor.recoveryCode = undefined
	user.multiFactor.isEnable = false
	await user.save()

	return res.success({
		data: { token, ...user._doc },
	})
}
