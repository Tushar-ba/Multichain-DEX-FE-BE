import '@core/declarations'
import { Schema, model as Model, Document, ObjectId } from 'mongoose'
import constant from '@core/constants'

export interface IPoolDetail extends Document {
	pairContract: string
	poolName: string
	token1: ObjectId
	pool_id: ObjectId
	token2: ObjectId
	token1_Address: string
	token2_Address: string
	transactionHash: string
	exchPrice:string
	tvl:number
	volume_24h:number
	volume_1w:number
	totalTVL:number
	apr:number
	volume_1hr:number
	volume_yesterday:number

}

const PoolSchema = new Schema<IPoolDetail>(
	{
		pairContract: { type: String},
		poolName: { type: String },
		token1: {
			type: Schema.Types.ObjectId,
			ref: constant.MODELS.TOKEN,
		},
		token2: {
			type: Schema.Types.ObjectId,
			ref: constant.MODELS.TOKEN,
		},
		token1_Address: {
			type: String
		},
		token2_Address: {
			type: String
		},
		transactionHash: {
			type: String
		},
		exchPrice:{
			type: String
		},
		tvl:{
			type: Number
		},
		volume_24h:{
			type: Number
		},
		volume_1w:{
			type: Number
		},
		totalTVL:{
			type: Number
		},
		apr:{
			type: Number
		},
		volume_1hr:{
			type: Number
		},
		pool_id: {
            type: Schema.Types.ObjectId,
            ref: constant.MODELS.POOL,
            // required: true
        },
		volume_yesterday:{
			type:Number
		},
	},
	{
		timestamps: true,
		versionKey: false,
	}
)

const PoolPriceModel = Model<IPoolDetail>(constant.MODELS.POOL_PRICE, PoolSchema)
export default PoolPriceModel
