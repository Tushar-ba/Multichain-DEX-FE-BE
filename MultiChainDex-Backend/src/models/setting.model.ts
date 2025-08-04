import '@core/declarations'
import { Schema, model as Model } from 'mongoose'
import constant from '@core/constants'

export interface I_Setting {
	walletAddress: string
	slipPage: number
	type:string
}

const SettingSchema = new Schema<I_Setting>(
	{
        walletAddress: {
			type: String
		},
		slipPage: {
			type: Number
		},
		type:{
			type:String,
			default:'swap'
		}
    },
	{
		timestamps: true,
		versionKey: false,
	}
)

const SettingModel = Model<I_Setting>(constant.MODELS.SETTING, SettingSchema)

export default SettingModel
