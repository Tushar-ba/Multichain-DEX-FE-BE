import constant from '@core/constants'
import joi from 'joi'
import joiObjectId from 'joi-objectid'

const objectId = joiObjectId(joi)

export const CreateTokenPriceDTO = joi.object({
    ticker:joi.string().optional(),
    img: joi.string().optional(),  // Not required based on provided structure
    name: joi.string().optional(),
    address: joi.string().optional(),
    decimals: joi.number().optional(),
});
