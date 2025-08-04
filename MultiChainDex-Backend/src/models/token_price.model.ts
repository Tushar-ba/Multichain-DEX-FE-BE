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
	tvl: number
	totalSupply: number
}

//schema for the token
const TokenSchema = new Schema<I_Token>(
	{
		ticker: { type: String },
		img: { type: String },
		name: { type: String },
		address: { type: String },
		decimals: { type: Number },
		price: { type: Number },
		market_cap: { type: Number },
		volume_24h: { type: Number },
		price_change_24h: { type: Number },
		last_updated_at: { type: Number },
		tickerId: { type: String },
		isUnRegistered: { type: Boolean, default: false },
		tvl: {
			type: Number,
		},
		totalSupply: Number,
	},
	{
		timestamps: true,
		versionKey: false,
	}
)

// Create compound index on ticker and createdAt
TokenSchema.index({ ticker: 1, createdAt: -1 })

// Create the model from the schema
const TokenPriceModel = model<I_Token>(constants.MODELS.TOKEN_PRICE, TokenSchema)
export default TokenPriceModel
