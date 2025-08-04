import { Response, Request } from 'express'

declare module 'express-serve-static-core' {
	interface Response {
		[key: string]: any // eslint-disable-line
		unprocessableEntity: CallableFunction
		success: CallableFunction
		badRequest: CallableFunction
		notFound: CallableFunction
		internalServerError: CallableFunction
		unauthorized: CallableFunction
		created: CallableFunction
	}
	interface Request {
		user: any
		isBrowser: any
	}
}
