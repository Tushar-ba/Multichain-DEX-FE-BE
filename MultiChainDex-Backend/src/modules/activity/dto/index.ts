import constant from '@core/constants'
import joi from 'joi'
import joiObjectId from 'joi-objectid'

const objectId = joiObjectId(joi)

export const CreateLiquidityTransactionDTO = joi.object({
    pool_id: objectId().optional(),
    transactionHash: joi.string().required(),
    accountWalletPublicAddress: joi.string().required(),
    token1: objectId().required(),
    token2: objectId().required(),
    type: joi.string().valid(...constant.LIQUIDITY_TYPE).required(),
    amountToken1: joi.when('type', {
        is: 'Add', 
        then: joi.number().required(), 
        otherwise:joi.number().optional(), 
    }),
    amountToken2: joi.when('type', {
        is: 'Add',
        then: joi.number().required(),
        otherwise: joi.number().optional(), 
    }),
    poolToken:joi.number().optional(),
        
})
