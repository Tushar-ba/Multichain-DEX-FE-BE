import '@core/declarations'
import { Schema, model as Model, ObjectId } from 'mongoose'
import constant from '@core/constants'

export interface I_Transaction {
	transactionHash: string
	accountWalletPublicAddress: string
	token1: ObjectId
	token2: ObjectId
	pool_id: ObjectId
	amountToken1: number
	amountToken2: number
	priceToken1: number
	priceToken2: number
	latestReserve1: number
	latestReserve2: number
	tradeVolume: number
	transaction: string
	type: string
	poolToken: number
}

const LiquidityTransactionSchema = new Schema<I_Transaction>(
	{
		transactionHash: {
			type: String,
			required: true,
		},
		accountWalletPublicAddress: {
			type: String,
			required: true,
		},
		token1: {
			type: Schema.Types.ObjectId,
			ref: constant.MODELS.TOKEN,
			required: true,
		},
		token2: {
			type: Schema.Types.ObjectId,
			ref: constant.MODELS.TOKEN,
			required: true,
		},
		pool_id: {
			type: Schema.Types.ObjectId,
			ref: constant.MODELS.POOL,
			// required: true
		},
		amountToken1: {
			type: Number,
		},
		amountToken2: {
			type: Number,
		},
		priceToken1: {
			type: Number,
		},
		priceToken2: {
			type: Number,
		},
		latestReserve1: {
			type: Number,
		},
		latestReserve2: {
			type: Number,
		},
		tradeVolume: Number,
		type: {
			type: String,
			enum: ['Swap', 'Add', 'Remove'],
		},
		poolToken: {
			type: Number,
		},
	},
	{
		timestamps: true,
		versionKey: false,
	}
)

const LiquidityTransactionModel = Model<I_Transaction>(
	constant.MODELS.LIQUIDITY,
	LiquidityTransactionSchema
)
export default LiquidityTransactionModel
