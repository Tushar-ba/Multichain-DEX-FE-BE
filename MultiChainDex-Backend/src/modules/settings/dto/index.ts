import joi from 'joi'


export const CreateSettingDTO = joi.object({
    slipPage: joi.number().required(),
    type:joi.string().optional()
})

