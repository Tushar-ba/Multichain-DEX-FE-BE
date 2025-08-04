import '@core/declarations'
import { Schema, model as Model, ObjectId } from 'mongoose'
import constant from '@core/constants'

export interface I_Transaction {
    // transactionHash: string
    // token1: ObjectId
    // token2: ObjectId
    marketValueToken1Total: number
    marketValueToken2Total: number   
    finalMarketValue: number 
}

const TransactionSchema = new Schema<I_Transaction>(
    {
        // transactionHash: {
        //     type: String,
        //     required: true
        // },
        // token1: {
        //     type: Schema.Types.ObjectId,
        //     ref: constant.MODELS.TOKEN,
        //     required: true
        // },
        // token2: {
        //     type: Schema.Types.ObjectId,
        //     ref: constant.MODELS.TOKEN,
        //     required: true
        // },
        marketValueToken1Total: {
            type: Number,
            required: true
        },
        marketValueToken2Total: {
            type: Number,
            required: true
        },
        finalMarketValue: {
            type: Number,
            required: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
)

const MarketValueModel = Model<I_Transaction>(constant.MODELS.MARKET_VALUE, TransactionSchema)
export default MarketValueModel
