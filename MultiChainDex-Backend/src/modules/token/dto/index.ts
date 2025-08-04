// import constant from '@core/constants'
import joi from 'joi'
// import joiObjectId from 'joi-objectid'

// const objectId = joiObjectId(joi)

export const CreateTokenDTO = joi.object({
	ticker: joi.string().optional(),
	img: joi.string().optional(), // Not required based on provided structure
	name: joi.string().optional(),
	address: joi.string().optional(),
	decimals: joi.number().optional(),
})

export const GetTokensDTO = joi.object({
	startIndex: joi.number().positive().optional(),
	itemsPerPage: joi.number().positive().optional(),
	search: joi.string().optional().allow(''),
	timePeriod: joi.string().valid('1d', '1w', '1m', '1y').optional(),
	type: joi.string().valid('gainer', 'looser').optional(),
})

export const GetTokenBalancesDTO = joi.object({
	address: joi.string().required(),
	tokens: joi.array().items(
		joi.object({
			address: joi.string().required(),
			symbol: joi.string().required(),
			chainId: joi.number().required(),
			decimals: joi.number().required()
		})
	).required()
})
