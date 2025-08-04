import '@core/declarations'
import { Request, Response } from 'express'
import speakeasy from 'speakeasy'
import qrcode from 'qrcode'

const recoveryCodeString = async (length: number) => {
	const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
	let result = ''
	for (let i = 0; i < length; i++) {
		const randomIndex = Math.floor(Math.random() * characters.length)
		result += characters[randomIndex]
	}

	// Check if already exist
	const user = await App.Models.User.findOne({
		'multiFactor.recoveryCode': result,
	})
	if (user) {
		result = await recoveryCodeString(16)
	}
	return result
}

export default async function GenerateQR(req: Request, res: Response) {
	const _user = req.user._id

	const user = await App.Models.User.findById(_user)
	if (!user)
		return res.badRequest({
			message: 'User not found.',
		})

	if (user.multiFactor?.isEnable) {
		return res.badRequest({
			message: '2FA is already enabled.',
		})
	}

	const secret = speakeasy.generateSecret({ length: 15 })
	// const otpAuthUrl = speakeasy.otpauthURL({
	// 	secret: secret.base32,
	// 	label: `${App.Config.BRAND_NAME}`,
	// 	issuer: `${App.Config.BRAND_NAME}`,
	// })
	const customLabel = encodeURIComponent('PayFunds') // App name and user identifier

	// Generate OTP Auth URL with the custom label
	const otpAuthUrl = speakeasy.otpauthURL({
		secret: secret.base32,
		label: customLabel, // Custom label
		encoding: 'base32',
		algorithm: 'sha1', // Default is 'sha1'
		digits: 6, // Number of OTP digits
		period: 30, // OTP validity period in seconds
	})

	const qrCodeResp = await qrcode.toDataURL(otpAuthUrl)
	if (!qrCodeResp) {
		return res.internalServerError()
	}

	const recoveryCode = await recoveryCodeString(16)
	user.multiFactor.googleAuthenticator.secretKey = secret.base32
	user.multiFactor.recoveryCode = recoveryCode
	await user.save()

	return res.success({
		data: { secret: secret.base32, secretUri: qrCodeResp, recoveryCode },
	})
}
