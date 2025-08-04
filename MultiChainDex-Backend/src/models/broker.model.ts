import '@core/declarations'
import { Schema, model as Model, ObjectId } from 'mongoose'
import constant from '@core/constants'

const { ObjectId } = Schema.Types
export interface I_Broker {
	fullName: string
	email: string
	countryCode: string
	mobile: string
	referralCode: string
	walletAddress: string
	password: string
	commissionPercentage: number
	isDeleted: boolean
	isPasswordUpdated: boolean
	createdById: ObjectId
	updatedById: ObjectId
}

const BrokerSchema = new Schema<I_Broker>(
	{
		fullName: { type: String, required: true },
		email: { type: String, required: true, unique: true },
		countryCode: { type: String, required: true },
		mobile: { type: String, required: true },
		referralCode: { type: String, required: true, unique: true },
		walletAddress: { type: String },
		password: { type: String, required: true },
		commissionPercentage: { type: Number, required: true },
		isDeleted: { type: Boolean, default: false },
		isPasswordUpdated: { type: Boolean, default: false },
		createdById: { type: ObjectId, ref: constant.MODELS.USER },
		updatedById: { type: ObjectId, ref: constant.MODELS.USER },
	},
	{
		timestamps: true,
		versionKey: false,
	}
)

const BrokerModel = Model<I_Broker>(constant.MODELS.BROKER, BrokerSchema)

export default BrokerModel
