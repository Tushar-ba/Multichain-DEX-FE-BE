import joi, { symbol } from 'joi'
import joiObjectId from 'joi-objectid'

const objectId = joiObjectId(joi)

export const createWalletTransactionDto = joi.object({
    _token: objectId().messages({
        'string.pattern.name': 'Invalid Token ID format'
    }),
    _pool: objectId().messages({
        'string.pattern.name': 'Invalid Pool ID format'
    }),
    contractAddress: joi.string().messages({
        
        'string.empty': 'Contract address cannot be empty'
    }),
    symbol:  joi.string(),
    totalAmount: joi.number().positive().required().messages({
        'any.required': 'Total amount is required',
        'number.positive': 'Total amount must be positive'
    }),
    fromAddress: joi.string().required().messages({
        'any.required': 'From address is required',
        'string.empty': 'From address cannot be empty'
    }),
    toAddress: joi.string().required().messages({
        'any.required': 'To address is required',
        'string.empty': 'To address cannot be empty'
    }),
    txnHash: joi.string().messages({
        
        'string.empty': 'Transaction hash cannot be empty'
    })
})

export const getWalletTransactionDto = joi.object({
    page: joi.number().integer().min(1).default(1),
    limit: joi.number().integer().min(1).max(100).default(10),
    _user: objectId().messages({
        'string.pattern.name': 'Invalid User ID format'
    }),
    _token: objectId().messages({
        'string.pattern.name': 'Invalid Token ID format'
    }),
    _pool: objectId().messages({
        'string.pattern.name': 'Invalid Pool ID format'
    })
})

export const walletTransactionParamsDto = joi.object({
    id: objectId().required().messages({
        'any.required': 'Wallet transaction ID is required',
        'string.pattern.name': 'Invalid wallet transaction ID format'
    })
})