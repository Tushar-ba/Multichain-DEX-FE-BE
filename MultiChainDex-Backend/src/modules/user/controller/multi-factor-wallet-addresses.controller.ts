import requestValidator from '@helpers/request-validator.helper'
import { Request, Response } from 'express'
import { MultiFactorWalletAddressesDTO } from '../dto'

export default async function MultiFactorWalletAddresses(req: Request, res: Response) {
	const error = await requestValidator(MultiFactorWalletAddressesDTO, req.body)
	if (error) {
		return res.unprocessableEntity({ message: error })
	}
	const { walletAddresses }: any = req.body
	const walletAddressesRegex = walletAddresses.map(
		(address: string) => new RegExp(`^${address}$`, 'i')
	)
	const users = await App.Models.User.find({
		walletAddress: { $in: walletAddressesRegex },
	}).select('walletAddress multiFactor.isEnable')

	return res.success({
		data: users,
	})
}
