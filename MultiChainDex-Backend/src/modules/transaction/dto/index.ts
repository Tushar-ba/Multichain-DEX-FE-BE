import joi from 'joi'
import joiObjectId from 'joi-objectid'
import { sortFieldsOfGetPools } from '../controller/get-pools.controller'

const objectId = joiObjectId(joi)

export const CreateTransactionDTO = joi.object({
	transactionHash: joi.string().required(),
	accountWalletPublicAddress: joi.string().required(),
	token1: objectId().required(),
	token2: objectId().required(),
	amountToken1: joi.number().required(),
	amountToken2: joi.number().required(),
})

export const GetPoolsDTO = joi.object({
	startIndex: joi.number().positive().optional(),
	itemsPerPage: joi.number().positive().optional(),
	sortBy: joi
		.string()
		.valid(...sortFieldsOfGetPools.key)
		.optional(),
	sortValue: joi.string().valid('-1', '1').optional(),
	search: joi.string().optional().allow(''),
})
