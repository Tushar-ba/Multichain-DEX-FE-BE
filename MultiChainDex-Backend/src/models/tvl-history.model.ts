import { ObjectId, Schema, model } from 'mongoose'
import constants from '@core/constants'
import constant from '@core/constants'

//interface for the token
export interface I_Tvl_History {
	tvl: number
	pools: [
		{
			_id: ObjectId
			latestReserve1: number
			latestReserve2: number
			priceToken1: number
			priceToken2: number
		}
	]
}

//schema for the token
const TvlHistorySchema = new Schema<I_Tvl_History>(
	{
		tvl: { type: Number },
		pools: [
			{
				_id: {
					type: Schema.Types.ObjectId,
					ref: constant.MODELS.POOL,
				},
				latestReserve1: Number,
				latestReserve2: Number,
				priceToken1: Number,
				priceToken2: Number,
			},
		],
	},
	{
		timestamps: true,
		versionKey: false,
	}
)

// Create the model from the schema
const TvlHistoryModel = model<I_Tvl_History>(constants.MODELS.TVL_HISTORY, TvlHistorySchema)
export default TvlHistoryModel
