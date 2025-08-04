import { Logger } from '@core/logger'
import JWTHelper from '@helpers/jwt'
import { NextFunction, Request, Response } from 'express'
import { URL } from 'url'

export const authorize = async (req: Request, res: Response, next: NextFunction) => {
	try {
		const token = req.headers.authorization?.split(' ')[1]

		const user = await JWTHelper.GetUser({ token })

		if (!user) {
			return res.unauthorized()
		}
		req.user = user
		return next()
	} catch (error) {
		Logger.error(error)
		return res.unauthorized()
	}
}

export const isBrowser = async (req: Request, res: Response, next: NextFunction) => {
	try {
		let isBrowser = false
		console.log('req.headers:::', req.headers)
		const origin = req.headers['origin']
		if (origin) {
			const parsedOriginUrl = new URL(origin)
			console.log('parsedOriginUrl:::', parsedOriginUrl)
			const originHost = parsedOriginUrl.hostname
			console.log('originHost::', originHost)
			const frontEndUrl = App.Config.FRONTEND_HOST_URL
			const parsedFrontnUrl = new URL(frontEndUrl)
			const frontEndHost = parsedFrontnUrl.hostname
			console.log('frontEndHost::', frontEndHost)
			if (originHost == frontEndHost) {
				isBrowser = true
			}
		}
		req.isBrowser = isBrowser
		return next()
	} catch (error) {
		Logger.error(error)
		return res.unauthorized()
	}
}
