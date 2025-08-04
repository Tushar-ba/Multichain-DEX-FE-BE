import { Schema, model } from 'mongoose'
import constants from '@core/constants'

//interface for the token
export interface I_Token {
	ticker: string
	img: string
	name: string
	address: string
	decimals: number
	price: number
	market_cap: number
	volume_24h: number
	price_change_24h: number
	last_updated_at: number
	tickerId: string
	isUnRegistered: boolean
	totalSupply: number
}

//schema for the token
const TokenSchema = new Schema<I_Token>(
	{
		ticker: { type: String, required: true },
		img: { type: String, required: false }, // Not required based on provided structure
		name: { type: String, required: true },
		address: { type: String, required: true },
		decimals: { type: Number, required: true },
		price: { type: Number },
		market_cap: { type: Number },
		volume_24h: { type: Number },
		price_change_24h: { type: Number },
		last_updated_at: { type: Number },
		tickerId: { type: String },
		isUnRegistered: { type: Boolean, default: false },
		totalSupply: Number,
	},
	{
		timestamps: true,
		versionKey: false,
	}
)

// Create the model from the schema
const TokenModel = model<I_Token>(constants.MODELS.TOKEN, TokenSchema)
export default TokenModel
