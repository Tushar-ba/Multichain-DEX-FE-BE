import { Request, Response } from 'express'
import requestValidator from '@helpers/request-validator.helper'
import { CreateSettingDTO } from '../dto'

export default async function CreateSetting(req: Request, res: Response) {
	try {
		const error = await requestValidator(CreateSettingDTO, req.body)
		if (error) {
			return res.unprocessableEntity({ message: error })
		}

		const { slipPage, type } = req.body

		const isExist = await App.Models.Setting.findOne({
			walletAddress: req.user?.walletAddress,
			type: type ?? 'swap',
		})

		if (isExist) {
			isExist.slipPage = slipPage
			await isExist.save()
			return res.success({
				message: 'Slippage updated successfully',
				data: isExist._doc,
			})
		}

		const data = await App.Models.Setting.create({
			slipPage,
			walletAddress: req.user?.walletAddress,
			type: type ?? 'swap',
		})

		return res.success({
			message: 'Slippage created successfully',
			data: data._doc,
		})
	} catch (err) {
		return res.internalServerError({ err })
	}
}
