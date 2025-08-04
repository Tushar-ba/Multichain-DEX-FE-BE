import constant from '@core/constants'
import joi from 'joi'
import joiObjectId from 'joi-objectid'

const objectId = joiObjectId(joi)

export const CreatePoolDTO = joi.object({
    poolName: joi.string().required().messages({
        'string.base': 'Pool name must be a string',
        'string.empty': 'Pool name is required',
        'any.required': 'Pool name is required',
    }),
    pool: joi.string().optional(),
    pairContract: joi.string().required(),
    token1: objectId().required(),
    token2: objectId().required(),
});
export const CreatePoolTokenDTO = joi.object({
    poolName: joi.string().optional(),
    pool: joi.string().optional(),
    pairContract: joi.string().optional(),
    token1: objectId(),
    token2: objectId(),
    token1_Address: joi.string().required(), 
    token2_Address: joi.string().required(),
    transactionHash: joi.string().required()
});



export const GetPoolDTO = joi.object({
    token1: objectId().required(),
    token2: objectId().required(),
});